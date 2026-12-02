#!/usr/bin/env bash
# Build the Manshoor Android APK as a Trusted Web Activity (Bubblewrap).
#
# Usage:
#   bash scripts/build-android.sh [SITE_URL]
#
# SITE_URL defaults to the GitHub Pages origin of this repository (env-aware:
# GITHUB_REPOSITORY in CI, git remote locally). The manifest is served from
# THIS checkout over a local HTTP server, so the build never depends on a
# live deployment. The keystore is generated ephemerally for CI artifact
# signing — re-sign with your own release key for Play Store.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# ---------------------------------------------------------------- site URL
GIT_URL="$(git -C "$ROOT" config --get remote.origin.url 2>/dev/null || true)"
OWNER="${GITHUB_REPOSITORY_OWNER:-}"
NAME="${GITHUB_REPOSITORY_NAME:-}"
if [ -z "$OWNER" ] && [ -n "$GIT_URL" ]; then
  OWNER="$(printf '%s\n' "$GIT_URL" | awk -F'[:/]' '{print $(NF-1)}')"
  NAME="$(printf '%s\n' "$GIT_URL" | awk -F'/' '{print $NF}' | sed 's/\.git$//')"
fi
OWNER="${OWNER:-SeyedZellollahi}"
NAME="${NAME:-Manshoor}"
SITE_URL="${1:-https://${OWNER}.github.io/${NAME}}"
echo "SITE_URL = ${SITE_URL}"

command -v node >/dev/null      || { echo "node required" >&2; exit 1; }
command -v java >/dev/null      || { echo "JDK 17+ required (keytool)" >&2; exit 1; }
command -v keytool >/dev/null   || { echo "keytool not found" >&2; exit 1; }
command -v bubblewrap >/dev/null || npm install -g @bubblewrap/cli

WORK="${PWD}/android-build"
mkdir -p "$WORK"
cd "$WORK"

# 1) serve THIS checkout so bubblewrap reads the real manifest + icons
PORT=8791
python3 -m http.server "$PORT" --directory "$ROOT" >/dev/null 2>&1 &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT
sleep 1
MANIFEST_URL="http://localhost:${PORT}/manifest.webmanifest"

# 2) ephemeral keystore (never committed — see .gitignore)
if [ ! -f manshoor-keystore.jks ]; then
  keytool -genkeypair -v \
    -keystore manshoor-keystore.jks \
    -alias manshoor -keyalg RSA -keysize 2048 -validity 10950 \
    -storepass manshoor-key -keypass manshoor-key \
    -dname "CN=Manshoor, OU=Manshoor, O=SeyedZellollahi, C=IR"
fi

# 3) bubblewrap project from the local manifest, then build signed APK
if [ ! -f twa-manifest.json ]; then
  bubblewrap init --manifest="$MANIFEST_URL" --directory=. --skipPwaValidation
fi
bubblewrap update --skipVersionUpgrade --directory=. 2>/dev/null || true
bubblewrap build --skipPwaValidation --directory=.

# 4) name the artifact using the shared version source
VERSION="$(node -p "JSON.parse(require('fs').readFileSync('$ROOT/electron/package.json','utf8')).version")"
OUT="Manshoor-v${VERSION}-android.apk"
cp -f app-release-signed.apk "$OUT" 2>/dev/null || cp -f app-release-bundle.apk "$OUT"

echo "ANDROID_ARTIFACT=$OUT"
echo "Signing key password: manshoor-key (CI-ephemeral — replace for Play Store)"
ls -la "$OUT"
