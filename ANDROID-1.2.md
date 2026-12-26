# CitySeva 1.2

The release and development packages use com.cityseva.app, version code 3. Use the debug APK to upgrade the previous local debug build while keeping its data. Android cannot install a differently signed build over it. Before switching to release, send pending reports and record your reference numbers. Uninstalling removes local data.

## Build

Use Node 24, JDK 21, Android platform 37.0 and the Android Gradle wrapper. Supply the Firebase web settings from .env.example in .env.local and use the matching Android google-services.json. No signing material is included. Run npm ci, npm run build, npx cap sync android and then gradlew.bat assembleRelease from android. Sign the aligned release using Android apksigner with your own private release key. Use the same key for subsequent releases.

## Status alerts

Turn on Status alerts in the navigation drawer. While the app is running it observes Firestore status changes for the last 12 tracked references. The enable confirmation is local. Background delivery requires Google Play services, Firebase Cloud Messaging, notification permission and the deployed Firestore function. No complaint text is sent through FCM. The included function has not been deployed. The Firebase project owner should review access rules and billing before activation. Run npm ci inside functions and deploy only the cityseva-alerts codebase to the configured project after authorization. Avoid committing service account credentials.

## Offline submissions

A submitted report gets a reference and is stored in IndexedDB before sending. The app retries on launch, connection recovery, return to foreground and a one-minute timer while visible. Firestore transactions reuse the same document ID. The outbox retains failures until acknowledged or discarded. Keep CitySeva open to send. Do not uninstall or clear app data while the outbox has reports.

## Access

Password recovery uses Firebase Auth and the officer's registered email. No administrator password is embedded. A real account and authorized backend access are required for staff testing.
