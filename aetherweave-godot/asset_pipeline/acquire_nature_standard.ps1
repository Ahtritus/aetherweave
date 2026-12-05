param([Parameter(Mandatory)][string]$Destination)

$ErrorActionPreference = 'Stop'
$base = 'https://quaternius.itch.io/stylized-nature-megakit'
$expected = '298F6732B872E4CF7B30E6E7ABF9641C7F6DC6B326DF37AC089533ED7E3D58C9'
$pattern = '<meta\s+name="csrf_token"\s+(?:value|content)="([^"]+)"'
if (Test-Path -LiteralPath $Destination) { throw 'Choose a new archive destination.' }
$purchase = Invoke-WebRequest -Uri "$base/purchase" -SessionVariable natureSession -TimeoutSec 30
$token = [regex]::Match($purchase.Content, $pattern).Groups[1].Value
if (-not $token) { throw 'The publisher download form changed.' }
$pageLink = Invoke-RestMethod -Uri "$base/download_url" -Method Post -Body @{csrf_token=$token} -WebSession $natureSession -Headers @{'X-Requested-With'='XMLHttpRequest'; Referer="$base/purchase"} -TimeoutSec 30
$download = Invoke-WebRequest -Uri $pageLink.url -WebSession $natureSession -TimeoutSec 30
$token = [regex]::Match($download.Content, $pattern).Groups[1].Value
$uploads = [regex]::Matches($download.Content, 'data-upload_id="(\d+)"')
if (-not $token -or $uploads.Count -ne 1 -or $download.Content -notmatch 'Stylized Nature MegaKit\s*\[Standard\]') {
    throw 'Expected the free Standard download row.'
}
$upload = $uploads[0].Groups[1].Value
$file = Invoke-RestMethod -Uri "$base/file/${upload}?source=game_download" -Method Post -Body @{csrf_token=$token} -WebSession $natureSession -Headers @{'X-Requested-With'='XMLHttpRequest'; Referer=$pageLink.url} -TimeoutSec 30
if (-not $file.url) { throw 'The publisher did not supply the archive.' }
Invoke-WebRequest -Uri $file.url -OutFile $Destination -TimeoutSec 120
if ((Get-FileHash -LiteralPath $Destination).Hash -ne $expected) {
    throw 'The archive differs from the audited Standard pack.'
}
