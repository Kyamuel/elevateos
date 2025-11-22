# HumanOS Android Signed APK Guide

This guide packages a signed release APK for HumanOS.

## Prerequisites

- JDK 17 installed and `JAVA_HOME` set.
- Android SDK installed, `ANDROID_HOME` set, and `platform-tools`/`build-tools` on your `PATH`.
- Expo prebuild completed (`npx expo prebuild -p android`).

## 1) Generate a Keystore

Run in PowerShell (replace alias values):

```
keytool -genkey -v -keystore humanos-release-key.jks -keyalg RSA -keysize 2048 -validity 10000 -alias humanos
```

You will be asked for passwords and organization info. Keep the keystore and passwords safe.

Move the file to `android/app/humanos-release-key.jks`.

## 2) Configure Signing in Gradle

Edit `android/app/build.gradle` and add:

```
android {
  // ... existing config
  signingConfigs {
    release {
      storeFile file("humanos-release-key.jks")
      storePassword System.getenv("HUMANOS_STORE_PASSWORD")
      keyAlias System.getenv("HUMANOS_KEY_ALIAS")
      keyPassword System.getenv("HUMANOS_KEY_PASSWORD")
    }
  }
  buildTypes {
    release {
      // ... existing config
      signingConfig signingConfigs.release
      minifyEnabled true
      proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
    }
  }
}
```

Set environment variables:

```
$env:HUMANOS_STORE_PASSWORD = "<your-store-password>"
$env:HUMANOS_KEY_ALIAS = "humanos"
$env:HUMANOS_KEY_PASSWORD = "<your-key-password>"
```

## 3) Build Release APK

From the project root:

```
cd android
./gradlew.bat assembleRelease
```

The APK will be produced at:

```
android/app/build/outputs/apk/release/app-release.apk
```

## 4) Optional: Change Package Name

Edit `app.json` or `app.config.ts` and set:

```
{
  "expo": {
    "android": {
      "package": "com.yourbrand.humanos"
    }
  }
}
```

Then rerun:

```
npx expo prebuild -p android
```

## 5) Verify on Device

Install via ADB:

```
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

If you prefer managed builds, you can also use EAS Build:

```
npx expo install eas-cli
eas build -p android --profile production
```