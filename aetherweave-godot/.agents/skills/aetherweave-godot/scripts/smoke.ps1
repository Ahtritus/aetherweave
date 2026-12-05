param(
    [Parameter(Mandatory)][string]$Godot,
    [Parameter(Mandatory)][string]$Blender,
    [int]$Seed = 71
)
$ErrorActionPreference = 'Stop'
$Godot = (Get-Item -LiteralPath $Godot).FullName
$Blender = (Get-Item -LiteralPath $Blender).FullName
$scratch = Join-Path ([System.IO.Path]::GetTempPath()) ('aetherweave-pipeline-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $scratch | Out-Null
Write-Host "Pipeline scratch directory: $scratch"
$blenderProfile = Join-Path $scratch 'blender-config'
New-Item -ItemType Directory -Path $blenderProfile | Out-Null
$previousBlenderConfig = $env:BLENDER_USER_CONFIG
$previousBlenderResources = $env:BLENDER_USER_RESOURCES
$previousAppData = $env:APPDATA
try {
    $env:BLENDER_USER_CONFIG = $blenderProfile
    $env:BLENDER_USER_RESOURCES = $blenderProfile
    $env:APPDATA = $scratch
    $glb = Join-Path $scratch 'fixture.glb'
    $blenderOutput = & $Blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python (Join-Path $PSScriptRoot 'make_fixture.py') -- --out $glb --seed $Seed
    $blenderExit = $LASTEXITCODE
    $blenderOutput | Write-Output
    if ($blenderExit -ne 0) {
        throw "Blender exited with code $blenderExit"
    }
    if (-not ($blenderOutput -match '^BLENDER_FIXTURE_OK ')) { throw 'Blender success marker missing' }

    @'
config_version=5
[application]
config/name="Aetherweave Toolchain Fixture"
[rendering]
renderer/rendering_method="gl_compatibility"
'@ | Set-Content -LiteralPath (Join-Path $scratch 'project.godot') -Encoding utf8
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'verify_fixture.gd') -Destination $scratch
    $godotOutput = & $Godot --headless --path $scratch --log-file (Join-Path $scratch 'godot.log') --script res://verify_fixture.gd -- $glb 2>&1
    $godotExit = $LASTEXITCODE
    $godotOutput | Write-Output
    if ($godotExit -ne 0 -or -not ($godotOutput -match '^GODOT_FIXTURE_OK ') -or ($godotOutput -match '^ERROR:|SCRIPT ERROR:')) {
        throw "Godot smoke failed with exit code $godotExit"
    }
    Get-FileHash -LiteralPath $glb -Algorithm SHA256
} finally {
    $env:BLENDER_USER_CONFIG = $previousBlenderConfig
    $env:BLENDER_USER_RESOURCES = $previousBlenderResources
    $env:APPDATA = $previousAppData
}
