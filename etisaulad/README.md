# etisaulad

Minimal Android app: opens fullscreen with the cat picture.

- Ready APK: `etisaulad.apk` (install on the phone, allow "install from unknown sources").
- Package: `com.etisaulad.app`, minSdk 21 (Android 5.0+).
- Picture: `app/src/main/res/drawable-nodpi/cat.jpg`, launcher icon in `app/src/main/res/mipmap-*`.

Build: `./gradlew assembleRelease` (needs Android SDK; set `sdk.dir` in `local.properties`).
The release build is signed with the debug key — use your own keystore before publishing to a store.
