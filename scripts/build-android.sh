#!/usr/bin/env bash
# Builds the Moss & Mellow Android app (APK) without Gradle.
#
# Needs: Node.js, a JDK 17 (set JAVA_HOME or have java on PATH) and the Android
# SDK (set ANDROID_HOME or ANDROID_SDK_ROOT) with one platform and build-tools.
# Output: release/MossAndMellow-<version>-android.apk
#
# Signing:
#   - By default this uses android/keystore/moss-mellow.keystore and creates it
#     with a random password on the first build. Keep that folder safe: Android
#     only installs an update if it is signed with the same key.
#   - In CI, set ANDROID_KEYSTORE_BASE64 and ANDROID_KEYSTORE_PASSWORD instead.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"

fail() { echo "Android build failed: $*" >&2; exit 1; }

# --- Locate the toolchain -----------------------------------------------------
if [ -z "${JAVA_HOME:-}" ] && command -v javac >/dev/null 2>&1; then
  JAVA_HOME="$(dirname "$(dirname "$(readlink -f "$(command -v javac)")")")"
fi
[ -n "${JAVA_HOME:-}" ] && [ -x "$JAVA_HOME/bin/javac" ] || fail "set JAVA_HOME to a JDK 17"
export JAVA_HOME
export PATH="$JAVA_HOME/bin:$PATH"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
[ -n "$sdk" ] && [ -d "$sdk" ] || fail "set ANDROID_HOME to your Android SDK folder"
[ -d "$sdk/build-tools" ] || fail "no build-tools in $sdk (install build-tools;34.0.0)"
[ -d "$sdk/platforms" ] || fail "no platforms in $sdk (install platforms;android-34)"

# Pick the newest installed build-tools and platform that can compile this app.
BUILD_TOOLS="$(ls "$sdk/build-tools" | sort -V | tail -1)"
PLATFORM="$(ls "$sdk/platforms" | grep -E '^android-[0-9]+$' | sort -V | tail -1)"
BT="$sdk/build-tools/$BUILD_TOOLS"
ANDROID_JAR="$sdk/platforms/$PLATFORM/android.jar"
[ -x "$BT/aapt2" ] || fail "aapt2 not found in $BT"
[ -f "$ANDROID_JAR" ] || fail "android.jar not found in $sdk/platforms/$PLATFORM"

# --- Version and game files ---------------------------------------------------
VERSION_NAME="$(node -p "require('./package.json').version")"
IFS=. read -r v_major v_minor v_patch <<< "$VERSION_NAME"
VERSION_CODE="${ANDROID_VERSION_CODE:-$(( v_major * 10000 + v_minor * 100 + v_patch ))}"

node scripts/build.mjs

rm -rf android/assets/www android/build
mkdir -p android/assets/www android/build/gen android/build/classes android/build/dex android/build/obj release
cp -R dist/. android/assets/www/

# --- Compile resources and link the base APK ----------------------------------
"$BT/aapt2" compile --dir android/res -o android/build/res.zip
"$BT/aapt2" link \
  -o android/build/app-unaligned.apk \
  -I "$ANDROID_JAR" \
  --manifest android/AndroidManifest.xml \
  -R android/build/res.zip \
  --java android/build/gen \
  -A android/assets \
  --min-sdk-version 24 \
  --target-sdk-version 34 \
  --version-code "$VERSION_CODE" \
  --version-name "$VERSION_NAME" \
  --auto-add-overlay

# --- Compile the Java code and turn it into classes.dex -----------------------
"$JAVA_HOME/bin/javac" --release 11 -Xlint:-options \
  -classpath "$ANDROID_JAR" \
  -d android/build/classes \
  $(find android/build/gen android/java -name '*.java')
"$JAVA_HOME/bin/jar" cf android/build/classes.jar -C android/build/classes .
"$BT/d8" --release --lib "$ANDROID_JAR" --min-api 24 --output android/build/dex android/build/classes.jar
(cd android/build/dex && zip -q ../app-unaligned.apk classes.dex)

# --- Align and sign -----------------------------------------------------------
"$BT/zipalign" -f 4 android/build/app-unaligned.apk android/build/app-aligned.apk

keystore_dir="android/keystore"
ks_file="$keystore_dir/moss-mellow.keystore"
props_file="$keystore_dir/keystore.properties"
if [ -n "${ANDROID_KEYSTORE_BASE64:-}" ]; then
  mkdir -p "$keystore_dir"
  ks_file="$keystore_dir/ci-keystore.jks"
  printf '%s' "$ANDROID_KEYSTORE_BASE64" | base64 -d > "$ks_file"
  [ -n "${ANDROID_KEYSTORE_PASSWORD:-}" ] || fail "ANDROID_KEYSTORE_PASSWORD is not set"
  ks_pass="$ANDROID_KEYSTORE_PASSWORD"
  key_alias="${ANDROID_KEY_ALIAS:-mossmellow}"
  key_pass="${ANDROID_KEY_PASSWORD:-$ks_pass}"
else
  if [ -f "$ks_file" ] && [ -f "$props_file" ]; then
    # shellcheck disable=SC1090
    . "$props_file"
    ks_pass="$storePassword"
    key_alias="$keyAlias"
    key_pass="$keyPassword"
  else
    mkdir -p "$keystore_dir"
    ks_pass="$(od -An -tx1 -N16 /dev/urandom | tr -d ' \n')"
    key_alias="mossmellow"
    key_pass="$ks_pass"
    "$JAVA_HOME/bin/keytool" -genkeypair -noprompt \
      -keystore "$ks_file" -storetype PKCS12 \
      -alias "$key_alias" -keyalg RSA -keysize 2048 -validity 10000 \
      -storepass "$ks_pass" -keypass "$key_pass" \
      -dname "CN=Moss & Mellow, O=Moss & Mellow, C=US" >/dev/null 2>&1
    umask 077
    printf 'storePassword=%s\nkeyAlias=%s\nkeyPassword=%s\n' "$ks_pass" "$key_alias" "$key_pass" > "$props_file"
    echo "Made a new signing key: $ks_file (keep it safe; you need it for future updates)"
  fi
fi

out_apk="release/MossAndMellow-$VERSION_NAME-android.apk"
rm -f "$out_apk"
"$BT/apksigner" sign \
  --ks "$ks_file" \
  --ks-key-alias "$key_alias" \
  --ks-pass "pass:$ks_pass" \
  --key-pass "pass:$key_pass" \
  --v4-signing-enabled false \
  --out "$out_apk" \
  android/build/app-aligned.apk
rm -f "$out_apk.idsig" android/build/app-aligned.apk android/build/app-unaligned.apk
"$BT/apksigner" verify --print-certs "$out_apk" | head -4
ls -lh "$out_apk"
