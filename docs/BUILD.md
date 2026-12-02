# ساخت بسته‌های نصبی — Building the installers

Every installer is built by **one manual workflow**:
`Actions → 🚀 Build installers & release → Run workflow`.

Inputs: `version` (tag, e.g. `v0.9.1`), `draft` (yes/no). The workflow runs
four jobs (android / windows / macos / linux), then a release job publishes
one polished GitHub Release whose notes contain a per-OS badge table.

## What each job produces
| Job | Runner | Artifacts |
| --- | --- | --- |
| android | ubuntu | `Manshoor-<v>-android.apk` |
| windows | windows | `Manshoor-<v>-setup.exe` (NSIS), `Manshoor-<v>-portable.exe` |
| macos | macos | `Manshoor-<v>-macos.dmg`, `Manshoor-<v>-macos.zip` |
| linux | ubuntu | `Manshoor-<v>-linux.AppImage`, `.deb`, `.rpm` |

## Android (Trusted Web Activity via Bubblewrap)
`scripts/build-android.sh` boots a tiny local HTTP server, points Bubblewrap
at the **local** `manifest.webmanifest` (no dependency on a live Pages URL),
generates an ephemeral upload keystore (CI-only; users re-sign with their own
release key for Play Store) and signs the APK. Java 17 + Android SDK come
from the workflow. The TWA loads the published GitHub Pages URL at runtime.

## Desktop (Electron + electron-builder)
`scripts/prepare-electron.sh` copies the freshly assembled `Manshoor.html`
into `electron/app/` together with icons; each OS job runs
`npx electron-builder --publish never` with targets from
`electron/package.json` (`build` section). The shell (`electron/main.js`)
loads the file over `file://` — fully offline, auto-updates intentionally off.

## macOS signing
DMGs are unsigned by default (Gatekeeper: right-click → Open, or
`xattr -cr Manshoor-*.app`). To sign, add secrets `MAC_CERT_P12` +
`MAC_CERT_PASSWORD` and set `CSC_LINK`/`CSC_KEY_PASSWORD` in the workflow
environment — electron-builder picks them up automatically.

## Local builds
```bash
# desktop (needs node 20+)
cd electron && npm install && bash scripts/prepare-electron.sh && npx electron-builder
# android (needs node 18+, JDK 17, Android SDK)
bash scripts/build-android.sh https://<user>.github.io/<repo>/
```
