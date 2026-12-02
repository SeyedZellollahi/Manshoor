#!/usr/bin/env bash
# Assemble the desktop payload: copy the freshly built single-file app and the
# icon set into the electron shell. Idempotent; run before electron-builder.
set -euo pipefail
cd "$(dirname "$0")/.."   # repo root

APP="Manshoor.html"
[ -f "$APP" ] || { echo "ERROR: $APP not found — run 'bash assemble.sh' first (CI assembles it)." >&2; exit 1; }

mkdir -p electron/app electron/resources
cp -f "$APP" electron/app/Manshoor.html
cp -f icons/icon-1024.png electron/resources/icon.png
cp -f icons/icon.ico      electron/resources/icon.ico

echo "electron payload ready:"
ls -la electron/app electron/resources | sed 's/^/  /'
