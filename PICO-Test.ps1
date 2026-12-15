param([switch]$Install,[string]$Apk=(Join-Path $PSScriptRoot "MemoryVerse-1.0.apk"))
$ErrorActionPreference="Stop"
function Invoke-Device {
  $out = & adb @args
  if ($LASTEXITCODE -ne 0) { throw "adb failed $args" }
  return $out
}
$devices=@(Invoke-Device devices | Where-Object { $_ -match '\sdevice$' })
if ($devices.Count -ne 1) { throw 'Connect one authorized PICO device or official emulator.' }
$api=[int](Invoke-Device shell getprop ro.build.version.sdk)
$abi=Invoke-Device shell getprop ro.product.cpu.abilist
Write-Output "API $api / $abi"
if ($api -lt 35 -or $abi -notmatch 'arm64-v8a') {throw 'Check API level and ARM64 support.'}
if ($Install) {
 if ((Get-FileHash $Apk).Hash -ne 'df42657d1d3d9f24127c45722a276529045f341e4f87d8019124f30b61717385') { throw 'Unexpected APK hash' }
 Invoke-Device install -r $Apk
}
$app='dev.gabak.memory'
$launch=Invoke-Device shell am start -W -n "$app/.app.LaunchActivity"
$launch
if (($launch -join " ") -notmatch "Status: ok") { throw "Launch failed" }
Start-Sleep -Seconds 10
$running=Invoke-Device shell pidof $app
if (!$running) { throw 'Process not running' }
Write-Output 'Process alive after 10 seconds. Complete visual checks in README.md.'
