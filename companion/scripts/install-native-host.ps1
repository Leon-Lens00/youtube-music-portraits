param(
  [Parameter(Mandatory = $true)]
  [string]$ExtensionId,

  [Parameter(Mandatory = $true)]
  [string]$DiscordClientId,

  [string]$AcoustIdClientKey,

  [string]$FpcalcPath,

  [string]$AuddApiToken,

  [switch]$EnableAuddFallback,

  [ValidateSet('Brave', 'Chrome', 'Both')]
  [string]$Browser = 'Both'
)

$ErrorActionPreference = 'Stop'
$companionRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$executable = Join-Path $companionRoot 'dist\youtube-music-portraits-host.exe'

if (-not (Test-Path -LiteralPath $executable)) {
  throw "No existe $executable. Ejecutá primero el empaquetado manual del companion."
}

$configPath = Join-Path $companionRoot 'dist\config.json'
$utf8WithoutBom = New-Object System.Text.UTF8Encoding($false)
$config = @{ clientId = $DiscordClientId }
$existingRecognition = $null
if (Test-Path -LiteralPath $configPath) {
  try {
    $existingConfig = Get-Content -LiteralPath $configPath -Raw | ConvertFrom-Json
    $existingRecognition = $existingConfig.recognition
  } catch {
    # Invalid prior config is replaced without ever printing credential contents.
  }
}

if ([bool]$AcoustIdClientKey -ne [bool]$FpcalcPath) {
  throw 'AcoustID requiere -AcoustIdClientKey y -FpcalcPath juntos.'
}

if ($AcoustIdClientKey -and $FpcalcPath) {
  $config.recognition = @{
    provider = 'acoustid'
    clientKey = $AcoustIdClientKey
    fpcalcPath = $FpcalcPath
  }
} elseif ($existingRecognition.provider -eq 'acoustid') {
  $config.recognition = $existingRecognition
} elseif ($AuddApiToken) {
  $config.recognition = @{ provider = 'audd'; apiToken = $AuddApiToken }
} elseif ($existingRecognition) {
  $config.recognition = $existingRecognition
}

if ($EnableAuddFallback) {
  if (-not $config.recognition -or $config.recognition.provider -ne 'acoustid') {
    throw '-EnableAuddFallback requiere una configuracion primaria de AcoustID.'
  }
  $fallbackToken = $AuddApiToken
  if (-not $fallbackToken -and $existingRecognition.provider -eq 'audd') {
    $fallbackToken = $existingRecognition.apiToken
  }
  if (-not $fallbackToken -and $existingRecognition.provider -eq 'acoustid') {
    $fallbackToken = $existingRecognition.fallback.apiToken
  }
  if (-not $fallbackToken) {
    throw '-EnableAuddFallback requiere -AuddApiToken o un token previamente guardado.'
  }
  $fallback = @{ provider = 'audd'; apiToken = $fallbackToken }
  if ($config.recognition -is [hashtable]) {
    $config.recognition['fallback'] = $fallback
  } else {
    $config.recognition | Add-Member -NotePropertyName fallback -NotePropertyValue $fallback -Force
  }
}
$configJson = $config | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText($configPath, $configJson, $utf8WithoutBom)

$manifestPath = Join-Path $companionRoot 'native-host\com.leon.youtube_music_portraits.json'
$manifest = @{
  name = 'com.leon.youtube_music_portraits'
  description = 'Discord Rich Presence bridge for YouTube Music Portraits'
  path = $executable
  type = 'stdio'
  allowed_origins = @("chrome-extension://$ExtensionId/")
}
$manifestJson = $manifest | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText($manifestPath, $manifestJson, $utf8WithoutBom)

$registryPaths = @()
if ($Browser -in @('Chrome', 'Both')) {
  $registryPaths += 'HKCU:\Software\Google\Chrome\NativeMessagingHosts\com.leon.youtube_music_portraits'
}
if ($Browser -in @('Brave', 'Both')) {
  $registryPaths += 'HKCU:\Software\BraveSoftware\Brave-Browser\NativeMessagingHosts\com.leon.youtube_music_portraits'
}

foreach ($registryPath in $registryPaths) {
  New-Item -Path $registryPath -Force | Out-Null
  Set-Item -Path $registryPath -Value $manifestPath
}

Write-Host "Native host instalado para $Browser. Reiniciá el navegador y Discord."
