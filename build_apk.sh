#!/bin/bash
set -e

echo "Downloading JDK..."
mkdir -p build_tools
cd build_tools
wget -qO jdk.tar.gz "https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.3%2B9/OpenJDK21U-jdk_x64_linux_hotspot_21.0.3_9.tar.gz"
echo "Extracting JDK..."
tar -xzf jdk.tar.gz

echo "Downloading Android CMD Line Tools..."
wget -qO cmdline.zip "https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip"
echo "Extracting CMD Line Tools..."
unzip -q cmdline.zip
mkdir -p android-sdk/cmdline-tools/latest
mv cmdline-tools/bin cmdline-tools/lib cmdline-tools/source.properties android-sdk/cmdline-tools/latest/ || true

export JAVA_HOME=$PWD/jdk-21.0.3+9
export ANDROID_HOME=$PWD/android-sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$JAVA_HOME/bin

echo "Accepting licenses and downloading SDK components..."
yes | sdkmanager "platform-tools" "platforms;android-34" "build-tools;34.0.0"

echo "Building APK..."
cd ../android
./gradlew assembleDebug
