# Build the Android app (debug-signed APK) from the current web app.
#   powershell -ExecutionPolicy Bypass -File app\scripts\build-android.ps1
# Expects the JDK and Android SDK in C:\Users\<you>\Android (see README), or
# JAVA_HOME / ANDROID_HOME already set.
# each step's exit code is checked below; 'Stop' would also abort on harmless warnings tools print to stderr
$ErrorActionPreference = 'Continue'
$app = Split-Path -Parent $PSScriptRoot
$tools = Join-Path $env:USERPROFILE 'Android'
if (-not $env:JAVA_HOME) { $env:JAVA_HOME = Join-Path $tools 'jdk-21' }
if (-not $env:ANDROID_HOME) { $env:ANDROID_HOME = Join-Path $tools 'Sdk' }
$env:Path = "$env:JAVA_HOME\bin;$env:Path"

Push-Location $app
try {
  npm run build
  if ($LASTEXITCODE) { throw 'web build failed' }
  npx cap sync android
  if ($LASTEXITCODE) { throw 'capacitor sync failed' }
  # Gradle reads the SDK location from here (forward slashes: backslashes are escapes in .properties)
  "sdk.dir=$($env:ANDROID_HOME -replace '\\', '/')" | Set-Content -Encoding ascii android\local.properties
  Push-Location android
  .\gradlew.bat assembleDebug --console=plain
  if ($LASTEXITCODE) { throw 'gradle build failed' }
  Pop-Location
  $version = (Select-String -Path android\app\build.gradle -Pattern 'versionName "(.+)"').Matches[0].Groups[1].Value
  $out = Join-Path (Split-Path -Parent $app) "android-build\Phoni-$version.apk"
  New-Item -ItemType Directory -Force (Split-Path $out) | Out-Null
  Copy-Item android\app\build\outputs\apk\debug\app-debug.apk $out -Force
  Write-Host "APK: $out"
} finally {
  Pop-Location
}
