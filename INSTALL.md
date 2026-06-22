# ClawCraft Installation Guide

## How to play on Desktop
1. Install dependencies: `npm install`
2. Run in development: `npm run electron:dev`
3. Build for production: `npm run electron:build` (This will create an executable in the `dist_electron` folder).

## How to make an APK for Mobile
Since I am an AI, I cannot provide you with a pre-built `.apk` file directly, but you can generate one very easily using these steps:

1. **Setup Environment**: Install [Android Studio](https://developer.android.com/studio) and the Android SDK.
2. **Build the Project**: Run `npm run build` to generate the web files.
3. **Sync Capacitor**: Run `npx cap sync android` to copy the files into the Android project.
4. **Open in Android Studio**: Run `npx cap open android`.
5. **Generate APK**:
   - In Android Studio, go to **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
   - Once finished, a notification will appear with a "locate" link to your `app-debug.apk`.
6. **Install**: Copy this `.apk` to your phone and install it!

## Features
- Procedural world with Caves and Ores.
- Trees and diverse terrain.
- Building and breaking mechanics.
- Passive and Hostile mobs.
- Mobile touch controls (Virtual Joystick).
- World auto-saving to local storage.
- JavaScript Modding API.
