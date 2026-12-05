param(
    [switch]$Benchmark,
    [ValidateSet("1280x720", "1920x1080")][string]$Resolution = "1280x720",
    [string]$ExportDirectory,
    [string]$EvidenceDirectory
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

$mode = if ($Resolution -eq "1920x1080") { "--fullscreen" } else { "--windowed" }
$peak = 0
$qualifiedReport = $null
$previousAppData = $env:APPDATA
try {
    $env:APPDATA = $profile
    # Prove framebuffer dimensions, then time a warm repeat without PNG readback.
    $passes = if ($Benchmark) { @("capture", "timing") } else { @("capture") }
    foreach ($pass in $passes) {
        $logPath = Join-Path $evidence "$pass.log"
        $arguments = @($mode, "--resolution", $Resolution, "--log-file", ('"{0}"' -f $logPath), "--", "--benchmark")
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
            $qualifiedReport = $entry.Line.Replace("WEAVER_BENCH ", "") | ConvertFrom-Json
            $qualifiedReport | Add-Member NoteProperty physical_framebuffer $Resolution
            $qualifiedReport | Add-Member NoteProperty display_mode $mode.TrimStart('-')
            $qualifiedReport | Add-Member NoteProperty timing_pass "warm repeat without PNG readback"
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
