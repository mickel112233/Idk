# ClawCraft - Professional Minecraft Remake

ClawCraft is a high-performance, cross-platform voxel engine and game built from the ground up using TypeScript and Three.js.

## 🚀 How to Run (Desktop)
1. **Clone the repository.**
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Run in Development Mode:**
   ```bash
   npm run electron:dev
   ```
4. **Build for Desktop:**
   ```bash
   npm run electron:build
   ```
   The executable will be located in the `dist` or `dist_electron` folder.

## 📱 How to Build the APK (Mobile)
To play ClawCraft on your Android device, follow these steps:

1. **Prerequisites**: Install [Android Studio](https://developer.android.com/studio) and ensure you have the Android SDK.
2. **Build the Web Project**:
   ```bash
   npm run build
   ```
3. **Synchronize with Capacitor**:
   ```bash
   npx cap sync android
   ```
4. **Open in Android Studio**:
   ```bash
   npx cap open android
   ```
5. **Generate the APK**:
   - Inside Android Studio, wait for the project to sync.
   - Click **Build** -> **Build Bundle(s) / APK(s)** -> **Build APK(s)**.
   - Once the build is complete, click the **Locate** link in the popup to find `app-debug.apk`.
6. **Install on Phone**: Transfer the APK to your phone and install it (allow "Install from Unknown Sources").

## 📂 Game Structure
- **Modular Blocks**: Every block is defined in `src/world/blocks/` with its own `config.ts` and texture.
- **World Saves**: Worlds are saved to LocalStorage prefixed by the world name.
- **Multi-Platform**: A single codebase supports Web, Android, iOS, and Desktop.

## 🎮 Gameplay Features
- **Procedural Generation**: Infinite-like worlds with caves, ores, and forests.
- **Survival System**: Health and Hunger bars.
- **Entities**: Passive and hostile mobs with simple AI.
- **Modding**: Built-in JavaScript API for adding new features.
