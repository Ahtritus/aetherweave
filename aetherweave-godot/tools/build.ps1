param(
    [string]$Godot = "godot",
    [string]$OutputDirectory = "builds",
    [switch]$WindowsOnly
)
$ErrorActionPreference = "Stop"
$project = Split-Path -Parent $PSScriptRoot
Push-Location $project
try {
    $webDir = Join-Path $OutputDirectory "web"
    $windowsDir = Join-Path $OutputDirectory "windows"
    New-Item -ItemType Directory -Force $windowsDir | Out-Null
    & $Godot --headless --path . --editor --import
    if ($LASTEXITCODE) { throw "Resource import failed" }
    if (-not $WindowsOnly) {
        New-Item -ItemType Directory -Force $webDir | Out-Null
        & $Godot --headless --path . --export-release "Web" (Join-Path $webDir "index.html")
        if ($LASTEXITCODE) { throw "Web export failed" }
    }
    & $Godot --headless --path . --export-release "Windows Desktop" (Join-Path $windowsDir "Aetherweave.exe")
    if ($LASTEXITCODE) { throw "Windows export failed" }
} finally { Pop-Location }

