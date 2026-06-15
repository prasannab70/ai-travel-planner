# Wandr Android App Deployment Guide 🚀

The codebase has been successfully converted into a native Android app architecture using Capacitor and Vite, integrated with Firebase and the Groq AI API.

## What's Completed
1. **Routing Fixes:** The app now uses `HashRouter` which is required for Capacitor Android builds to prevent white-screen crashes on navigation.
2. **Capacitor Configuration:** Setup `capacitor.config.json` with HTTPS schemes, splash screens, and Android integration.
3. **Android Permissions:** Updated `AndroidManifest.xml` to include `INTERNET` and `ACCESS_NETWORK_STATE` for API/Firebase connectivity.
4. **Firebase Integration:** Users can login, register, reset passwords, and their trips are saved to Firestore in `users/{uid}/trips`.
5. **AI Migration:** Fully migrated to Groq API (`llama-3.3-70b-versatile`). It uses your API key.
6. **Smart Pages:** `TransportSmartPage` and `AgencyTripPreviewPage` prevent the user from being kicked out to a browser.
7. **Back Button Handle:** Hooked into Capacitor's back button so pressing physical back on Android navigates back in the app instead of instantly closing it.

## Next Steps for You (To get the APK on your phone)

Since you need to build the APK but `JAVA_HOME` isn't configured in this environment, follow these steps:

### Option 1: Open in Android Studio (Recommended)
1. Run the following command in your terminal:
   ```bash
   npx cap open android
   ```
2. Android Studio will open. Wait for Gradle to finish syncing (watch the progress bar at the bottom).
3. Go to **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
4. Once done, a popup will appear in the bottom right corner. Click **locate** to find your `.apk` file!
5. Transfer this `.apk` to your phone via USB, Google Drive, or email, and tap to install it.

### Option 2: Command Line (If you fix Java)
If you install Java 17 and set `JAVA_HOME`, you can run:
```bash
cd android
./gradlew assembleDebug
```
The APK will be located at: `android/app/build/outputs/apk/debug/app-debug.apk`.

### Important Note on Firebase:
If you plan to use Google Sign-in on the native Android app, you **MUST** download your `google-services.json` from the Firebase Console (Project Settings -> Add Android App), and place it in the `android/app/` folder. I have placed a dummy one there for now to prevent build errors. Email/Password login will work without it.
