param(
    [switch]$Benchmark,
    [ValidateSet("1280x720", "1920x1080")][string]$Resolution = "1280x720",
    [string]$ExportDirectory,
    [string]$EvidenceDirectory,
    [switch]$Windowed,
    [switch]$ExactRenderSize,
    [ValidateSet("procedural", "traveller", "both")][string]$SkinProfile,
    [switch]$DefaultWeaver,
    [switch]$CheckpointStudy
)
$ErrorActionPreference = "Stop"
$project = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
if (-not $ExportDirectory) { $ExportDirectory = Join-Path $project "builds/windows" }
$exportPath = (Resolve-Path -LiteralPath $ExportDirectory).Path
$game = (Resolve-Path -LiteralPath (Join-Path $exportPath "Aetherweave.exe")).Path
$pack = (Resolve-Path -LiteralPath (Join-Path $exportPath "Aetherweave.pck")).Path
$stamp = [DateTime]::UtcNow.ToString("yyyyMMddTHHmmssfffZ")
$evidence = if ($EvidenceDirectory) { [IO.Path]::GetFullPath($EvidenceDirectory) } else {
    Join-Path $project "docs/evidence/goal-01/native/$stamp-$Resolution"
}
$profile = Join-Path $project ".tools/native-check/$stamp"
New-Item -ItemType Directory -Path $evidence, $profile -Force | Out-Null

function Read-PngSize([string]$Path) {
    $bytes = [IO.File]::ReadAllBytes($Path)
    if ($bytes.Length -lt 24 -or [Text.Encoding]::ASCII.GetString($bytes, 12, 4) -ne "IHDR") {
        throw "No PNG image header in $Path"
    }
    return @(
        [Net.IPAddress]::NetworkToHostOrder([BitConverter]::ToInt32($bytes, 16))
        [Net.IPAddress]::NetworkToHostOrder([BitConverter]::ToInt32($bytes, 20))
    )
}

$mode = if ($Resolution -eq "1920x1080" -and -not $Windowed) { "--fullscreen" } else { "--windowed" }
$peak = 0
$qualifiedReport = $null
$previousAppData = $env:APPDATA
try {
    $env:APPDATA = $profile
    # Prove framebuffer dimensions, then time a warm repeat without capture during measurement.
    $passes = if ($Benchmark) { @("capture", "timing") } else { @("capture") }
    foreach ($pass in $passes) {
        $logPath = Join-Path $evidence "$pass.log"
        $arguments = @($mode, "--resolution", $Resolution, "--log-file", ('"{0}"' -f $logPath), "--", "--benchmark")
        if ($SkinProfile) { $arguments += "--skin-profile=$SkinProfile" }
        if ($CheckpointStudy) { $arguments += "--checkpoint-study" }
        if ($ExactRenderSize) { $arguments += "--benchmark-render-size=$Resolution" }
        if ($pass -eq "capture") { $arguments += ('"--evidence={0}"' -f $evidence) }
        $process = Start-Process -FilePath $game -ArgumentList $arguments -PassThru
        try {
            $deadline = [DateTime]::UtcNow.AddSeconds(110)
            while (-not $process.WaitForExit(250) -and [DateTime]::UtcNow -lt $deadline) {
                $process.Refresh()
                $peak = [Math]::Max([long]$peak, [long]$process.PeakWorkingSet64)
            }
            if (-not $process.HasExited) { throw "Native $pass pass timed out" }
            if ($process.ExitCode -ne 0) { throw "Native $pass pass exited with code $($process.ExitCode)" }
        } finally {
            if (-not $process.HasExited) { $process.Kill() }
            $process.Dispose()
        }

        $log = Get-Content -LiteralPath $logPath
        $log
        $entry = $log | Select-String 'WEAVER_BENCH ' | Select-Object -Last 1
        if ($log -match "SCRIPT ERROR|^ERROR:" -or -not $entry) { throw "Native $pass failed. See $logPath" }
        $report = $entry.Line.Replace("WEAVER_BENCH ", "") | ConvertFrom-Json
        $reportedSize = $report.render_size -join "x"
        $readbackSize = $report.readback_size -join "x"
        if ($ExactRenderSize -and ($reportedSize -ne $Resolution -or $readbackSize -ne $Resolution)) {
            throw "Native $pass requested $Resolution, but Godot reported $reportedSize and read back $readbackSize. See $logPath"
        }
        if ($CheckpointStudy -and (-not $report.checkpoint.character_id -or
                $report.checkpoint.status -notin @("new", "victory") -or $report.checkpoint.reward_count -gt 1)) {
            throw "Native checkpoint study did not activate correctly. See $logPath"
        }
        if ($DefaultWeaver -and (-not $report.skinned_weaver -or $report.walk_metres -lt 0.15 -or
                $report.accepted_casts.Count -ne 3 -or $report.accepted_casts -contains $false)) {
            throw "Native default Weaver route did not match. See $logPath"
        }
        if ($SkinProfile -and ($report.skin_activation.profile -ne $SkinProfile -or
                $report.skin_activation.traveller -ne ($SkinProfile -ne "procedural") -or
                $report.skin_activation.keeper -ne ($SkinProfile -eq "both") -or
                $report.walk_metres -lt 0.15 -or
                $report.accepted_casts.Count -ne 3 -or $report.accepted_casts -contains $false -or
                ($report.render_size -join "x") -ne $Resolution)) {
            throw "Native actor profile route did not match. See $logPath"
        }

        if ($pass -eq "capture") {
            $captureSizes = [ordered]@{}
            foreach ($name in @("native-clearing.png", "native-crown.png")) {
                $size = Read-PngSize (Join-Path $evidence $name)
                $captureSizes[$name] = $size -join "x"
            }
            $captureSizes | ConvertTo-Json | Set-Content -Encoding utf8 (Join-Path $evidence "framebuffer-sizes.json")
            if ($captureSizes.Values | Where-Object { $_ -ne $Resolution }) {
                throw "Expected both framebuffers to be $Resolution. Measured $($captureSizes.Values -join ', '). See $evidence"
            }
            $peak = 0
        } else {
            $qualifiedReport = $report
            $qualifiedReport | Add-Member NoteProperty captured_framebuffer $Resolution
            $qualifiedReport | Add-Member NoteProperty render_size_matches_capture ($reportedSize -eq $Resolution)
            $qualifiedReport | Add-Member NoteProperty display_mode $mode.TrimStart('-')
            $qualifiedReport | Add-Member NoteProperty timing_pass "warm repeat without readback during timed frames"
            $qualifiedReport | Add-Member NoteProperty framebuffer_verification $captureSizes
            $qualifiedReport | Add-Member NoteProperty peak_working_set_bytes $peak
            $qualifiedReport | Add-Member NoteProperty pack_sha256 (Get-FileHash -LiteralPath $pack).Hash
        }
    }
} finally {
    $env:APPDATA = $previousAppData
}
if ($qualifiedReport) {
    $qualifiedReport | ConvertTo-Json -Depth 4 | Set-Content -Encoding utf8 (Join-Path $evidence "native-timing.json")
}
Write-Output "Native evidence: $evidence"
