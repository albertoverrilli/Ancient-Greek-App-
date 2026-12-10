#!/usr/bin/env bash
# Build the Android app (debug-signed APK) from the current web app, on Linux.
#   bash app/scripts/build-android.sh
# Expects the JDK and Android SDK in ~/Android (jdk-21, Sdk), or JAVA_HOME /
# ANDROID_HOME already set. Same steps as build-android.ps1 on Windows.
# Note: the debug key lives in ~/.android/debug.keystore on the machine that
# builds; an APK signed with a different key cannot update over an old one.
set -euo pipefail
app="$(cd "$(dirname "$0")/.." && pwd)"
export JAVA_HOME="${JAVA_HOME:-$HOME/Android/jdk-21}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export PATH="$JAVA_HOME/bin:$PATH"

cd "$app"
npm run build
npx cap sync android
echo "sdk.dir=$ANDROID_HOME" > android/local.properties
(cd android && sh ./gradlew assembleDebug --console=plain)
version="$(grep -oP 'versionName "\K[^"]+' android/app/build.gradle)"
out="$(dirname "$app")/android-build/Phoni-$version.apk"
mkdir -p "$(dirname "$out")"
cp android/app/build/outputs/apk/debug/app-debug.apk "$out"
echo "APK: $out"
