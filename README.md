# Moss & Mellow

A cozy idle game about growing gentle cannabis strains, trimming buds, and running a warm little neighborhood shop.

The game is plain JavaScript. It runs in a browser, and it can be wrapped as an Android app and as a desktop app for Windows and Linux.

## Play

### Android phone

1. Download `MossAndMellow-<version>-android.apk` from the Releases page.
2. Open the file on your phone. If Android asks, allow installs from this source.
3. Start **Moss & Mellow** from your apps.

The app needs Android 7.0 or newer.

### Windows PC

1. Download `MossAndMellow-<version>-win-x64.zip` from the Releases page and unzip it.
2. Run `MossAndMellow.exe` inside the folder.

Windows may show a SmartScreen warning because the app is not code-signed. Choose **More info**, then **Run anyway**.

### Linux PC

1. Download `MossAndMellow-<version>-linux-x64.tar.gz` from the Releases page and unpack it.
2. Run `./moss-and-mellow` inside the folder.

If the app stops with a sandbox error (for example on Ubuntu 24.04), start it with `./moss-and-mellow --no-sandbox`.

### In a browser

Run `npm start` and open <http://localhost:3000>. Cloud sync works here and on the hosted website, using `/api/sync`. The Android and desktop apps keep saves on the device only.

## Saves

Your garden is saved on the device: in the browser storage of the app window on PC, and in the WebView storage on Android. The backup and restore buttons in the game copy saves between devices.

## Build from source

Needs Node.js 20 or newer.

```bash
npm install
npm run check          # syntax check
npm run build          # builds dist/ (the web version)
npm run icons          # makes app icons from the SVG art
npm run desktop:build  # builds release/MossAndMellow-<version>-linux-x64.tar.gz and -win-x64.zip
npm run android:build  # builds release/MossAndMellow-<version>-android.apk
```

The desktop build downloads Electron and works on Linux and macOS (it makes Windows and Linux apps).

The Android build needs a JDK 17 (`JAVA_HOME`) and the Android SDK (`ANDROID_HOME`) with one platform and build-tools. It does not use Gradle.

## Android signing key

The first Android build creates `android/keystore/moss-mellow.keystore` with a random password and saves the password in `android/keystore/keystore.properties`. This folder is not in git.

Keep it safe and private. Android only installs an update when the new APK is signed with the same key. If you lose it, you must uninstall the old app first, which deletes local saves.

For GitHub Actions, add these repository secrets so release builds are signed with your key:

- `ANDROID_KEYSTORE_BASE64`: the keystore file, encoded with `base64 -w0 android/keystore/moss-mellow.keystore`
- `ANDROID_KEYSTORE_PASSWORD`: the store password
- `ANDROID_KEY_ALIAS` (optional): `mossmellow`
- `ANDROID_KEY_PASSWORD` (optional): the key password

Without these secrets, CI makes a new key each run, and those APKs will not install over each other.

## Releases

Push a tag such as `v1.2.0` to start a release build. The workflow in `.github/workflows/build.yml` builds the APK, the Windows zip, and the Linux archive, then attaches them to the release.

Before you tag, update `version` in `package.json`. The Android version code is calculated from it automatically (`major * 10000 + minor * 100 + patch`).

## Project layout

- `index.html`, `styles.css`, `game.js`, `engine.js`: the game
- `server.mjs`: local web server with the cloud sync API; `worker.js`: the hosted version
- `desktop/`: Electron wrapper (`main.cjs`, `serve.cjs`) for the desktop apps
- `android/`: Android manifest, resources, icons, and `MainActivity.java` (one WebView that serves the game files from the app's assets)
- `scripts/`: build scripts (`build.mjs`, `desktop-build.mjs`, `build-android.sh`, `make-icons.mjs`)
