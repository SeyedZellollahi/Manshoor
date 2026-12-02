<div align="center">

<img src="assets/banner.svg" alt="Manshoor banner" width="100%">

# Manshoor — منشور

**Config Analysis & Censorship-Circumvention Toolkit — single-file, offline-first, telemetry-free**

*کیت تحلیل کانفیگ و عبور از فیلترینگ — تک‌فایل، آفلاین، بی‌سرور*

[![Version](https://img.shields.io/badge/version-v0.9.1-6EA8FF?style=flat-square)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-4DE0A2?style=flat-square)](LICENSE)
[![PWA](https://img.shields.io/badge/PWA-Installable-B46BFF?style=flat-square)](#install-the-app-pwa)
[![Privacy](https://img.shields.io/badge/Privacy-No%20Telemetry-41E0C0?style=flat-square)](docs/PRIVACY.md)
[![Tests](https://img.shields.io/badge/Tests-48%2F48-FFC44D?style=flat-square)](test/)

[مستندات فارسی](README.md) · [Changelog](CHANGELOG.md) · [Privacy](docs/PRIVACY.md) · [Security](SECURITY.md) · [Deploy guide](docs/DEPLOY.md)

</div>

---

**Manshoor** is a complete toolkit for analyzing, testing, generating and managing
circumvention configs, built as **one single HTML file**. There is no backend, no
account, no database and no deployment story to worry about: open the file and
everything — parsing 20+ protocols, real TCP health checks, the MASQUE generator,
the QR studio — runs inside your browser, on your device. No data ever leaves your
machine; there is no telemetry, no analytics and no third-party script anywhere in
the app.

Beyond the app itself, this repository ships a **complete distribution stack**:
automatic GitHub Pages deployment as an **installable PWA** (Android, iOS,
desktop), **native installers for Windows, macOS, Linux and Android** produced by
one manual GitHub Actions run, and a polished Release whose notes carry a
per-OS badge-button download table.

## ✨ Features

### 🔬 The analyzer (the core)
- **Full parsers for 20+ protocols**: VMess (WS/gRPC/HTTPUpgrade, Reality, TLS with
  fingerprint), VLESS, Trojan, Shadowsocks (SIP002 + plugins), ShadowsocksR,
  Hysteria1, Hysteria2, TUIC v4/v5, Juicity, AnyTLS, WireGuard (URI & INI file),
  MASQUE, SOCKS5, HTTP(S), NaïveProxy, Snell.
- **A professional ingest engine** that understands messy real-world input: HTML
  pages (tag stripping + link harvest), markdown (fenced blocks), CSV tables
  (quote-aware parser → link → model), free text & logs (harvesting buried links),
  whole-body or per-line Base64, Clash YAML and sing-box/v2ray JSON — routed by a
  depth-guarded smart orchestrator.
- **Three-in-one input card**: a *Text* tab (paste/sample), a *File* tab (drag &
  drop, multi-file, UTF-8 / UTF-16LE|BE with BOM + null-byte heuristics /
  windows-1252, up to 12 files × 20 MB, per-file report strip) and a *Web* tab
  (direct or opt-in relayed subscription fetch).
- **Live format detection** — a floating badge names the format as you type.
- **Real health checks**: parallel TCP ping with configurable timeout, DNS test,
  HTTP HEAD reachability timing, automatic ranking.
- **IP & geolocation** per server (IPv4/6, country flag, ASN) with a fleet health view.
- **Result management**: search, protocol/country filters, sorting, bulk select,
  copy/delete/favorite and **subscription regeneration** from results.
- **History v2**: pin, search, TXT export, autosave.

### 📱 Smart QR scanner
- Live camera via vendored jsQR, image picker, clipboard paste, drag & drop —
  decoded content feeds the analyzer directly.

### 🖼 QR & barcode studio
- QR with error-correction levels and custom colors; **Code128 / Code39** barcodes
  rendered as crisp vector SVG with a preview strip.

### 🛠 Generators & crypto tools
- **MASQUE generator** (X25519 identity, TUIC parameters) and **Reality generator**
  (X25519 keys, short-id, target SNI) with one-click copy.
- Base64/URL codecs, UUID tool, secure passphrase generator.

### 📡 Network page
- Multi-target ping, DNS (DoH/manual) checks, live latency profile, color-coded report.

### 🎨 Deep UI personalization
The settings panel (gear button next to the language switch) offers:

| Section | Options |
|:---|:---|
| Theme | Dark · Light · **System-follow** |
| Accent color | 8 curated presets + **custom color** with an auto-derived gradient partner |
| UI font | Vazirmatn · System · Monospace |
| Font size | 90 % – 115 % scale |
| Density | Cozy · Compact · Tighter |
| Corner radius | 4 – 30 px (three harmonized levels) |
| Glass blur | 0 – 30 px |
| Effects | Animated aurora background · animations on/off |

Everything is **auto-saved** and applied **before first paint** by a pre-paint
`<head>` script — you never see a theme flash on load.

### 🌐 Bilingual
Persian and English with one click; full RTL/LTR handling and a CDN webfont with
a safe fallback stack.

## 📲 Install the app (PWA)

Manshoor is a **full PWA**: `manifest.webmanifest`, a service worker using
network-first for the document and stale-while-revalidate for assets, versioned
caches and old-generation sweeping. After the first visit the app boots **fully
offline**.

The header shows an **Install App** button with the right behavior per platform:

| Platform | Install App behavior |
|:---|:---|
| 🤖 **Android** (Chrome/Edge) | Native browser dialog → app installs to the launcher and runs standalone |
| 🍎 **iOS / iPadOS** (Safari) | A beautiful 3-step **Add to Home Screen** guide opens (numbered, bilingual) |
| 🪟🖥 **Windows / macOS / Linux** (Chromium) | Native browser install in one click (desktop shortcut / app menu) |
| ✅ **Inside the installed app** | The button is **hidden** — the app knows it is already installed (standalone detection + persisted flag) |

**iOS step-by-step** (also shown inside the app):
1. Tap the **Share** button in Safari's bottom toolbar (square with an up arrow).
2. Choose **Add to Home Screen** in the popup list.
3. Tap **Add** — the Manshoor icon lands on your home screen and runs full-screen,
   independent of the browser.

The app icon is delivered as **SVG** on modern iOS (Safari 26+) and as a PNG
180×180 fallback elsewhere; Android gets a generated **maskable** icon (80 % safe
zone) for adaptive launchers.

> 💡 After installation on any platform the `pwaInstalled` flag is persisted —
> reopening the URL in a browser will never nag you with a duplicate install button.

## 🚀 Quick start

1. Open the app (Pages, the raw `Manshoor.html`, or the installed app).
2. In the **Analysis input** card pick one of three tabs:
   - **Text** — paste a config link, a Base64 subscription, Clash/sing-box output,
     or any mixture; the smart badge guesses the format.
   - **File** — drag & drop one or many text files (CSV, HTML share pages,
     `.txt` in any encoding…).
   - **Web** — give a subscription URL and hit *Fetch & analyze* (relay is opt-in).
3. Press **Analyze** — overview stats, the health table and the config list fill in.
4. Use the bottom dock for **Network / Tools / Generator / Subscription** — every
   page is independent and fully offline.

### Supported input formats

| Input | Detection | Result |
|:---|:---|:---|
| URI lines (`vmess://`…) | line-wise, junk-tolerant | full protocol models |
| Base64 subscription | whole-body or per-line | decode → re-analyze |
| Clash YAML | `proxies:` key | full field parse |
| sing-box / v2ray JSON | structure sniffing | outbounds / configs |
| WireGuard `.conf` | `[Interface]` | complete WG model |
| CSV table | known header names | row → link → model |
| HTML page | tag sniffing | strip + link harvest |
| Markdown | fenced code blocks | extraction & analysis |
| Free text / logs | URI pattern scan | buried-link harvest |
| Encodings | BOM + heuristics | UTF-8 / UTF-16LE|BE / windows-1252 |

## 📦 Native installers

Ready-made packages ship under [Releases](https://github.com/SeyedZellollahi/Manshoor/releases):

| OS | Package | Technology |
|:---|:---|:---|
| 🤖 Android | `Manshoor-vX-android.apk` | Trusted Web Activity (Bubblewrap) |
| 🪟 Windows | `…-setup.exe` + `…-portable.exe` | Electron 33 + NSIS |
| 🍎 macOS | `…-macos.dmg` + `…-macos.zip` | Electron 33 (arm64 + x64) |
| 🐧 Linux | `…-linux.AppImage` + `.deb` + `.rpm` | Electron 33 |

**One manual build**: *Actions → 🚀 Build installers & release → Run workflow* →
type a version (e.g. `v0.9.1`). Four jobs build in parallel and a release job
publishes a single polished Release with a **badge-button download table** per
file. Full details in [docs/BUILD.md](docs/BUILD.md); publishing walkthrough in [docs/DEPLOY.md](docs/DEPLOY.md).

## 🧑‍💻 Development

```bash
bash assemble.sh            # build the single file from parts/
node test/run_tests.js      # 48 checks incl. bit-exact QR & Code128 references
python3 -m http.server 8090 # preview at http://localhost:8090/Manshoor.html
```

Sources are modular; the assembled single file is what actually runs:

```
parts/
├── p00_head.html      <head> + the whole design system (CSS)
├── p02_body.html      markup of every page & modal
├── j00_core.js        i18n, storage, utilities, branding
├── j01_icons.js       inline SVG icon set
├── j01_x25519.js      X25519/Reality crypto
├── j02_qr.js j03_barcode.js   QR/barcode studios
├── j04_protocols.js   protocol parsers + the ingest engine
├── j05_yaml.js        lightweight YAML parser
├── j06_serialize.js   URI/YAML/JSON/Base64 serializers
├── j07_audit.js       health & ranking engine
├── j08_net.js         TCP ping / DNS
├── j09_generators.js  MASQUE/Reality generators
├── j10…j15            analyzer/network/tools/generator/subscription UI
├── j17_ui_settings.js UI-personalization panel
└── j18_pwa.js         PWA install engine + service worker registration
```

Contribution rules, code style and architecture constraints live in
[CONTRIBUTING.md](CONTRIBUTING.md) — the headline ones: the output stays a
single file, no new runtime dependencies, and every user-facing string must
exist in both i18n dictionaries.

## 🗂 Repository layout

```
Manshoor.html            ← the app (single file — open or deploy directly)
manifest.webmanifest     ← PWA manifest
sw.js                    ← offline service worker
icons/                   ← SVG any/maskable/apple-touch + full PNG/ICO set
assets/                  ← logo + animated banner (README & releases)
electron/                ← desktop shell (win/mac/linux)
scripts/                 ← build-android.sh · prepare-electron.sh · gen-release-notes.js
.github/workflows/       ← pages.yml (PWA deploy) · release.yml (installer factory)
docs/                    ← DEPLOY.md · BUILD.md · PRIVACY.md
test/                    ← 48 checks with vendored references
LICENSE · CHANGELOG.md · SECURITY.md · CONTRIBUTING.md
```

## ❓ FAQ

**Does it work without internet?** Yes — only the webfont comes from a CDN, and
its absence degrades gracefully to the fallback font stack. An installed PWA
always boots offline after the first visit.

**Where does my data go?** Nowhere. Analysis, history and settings live in this
origin's `localStorage`; the service worker caches same-origin assets only. See
[docs/PRIVACY.md](docs/PRIVACY.md).

**Why does iOS open a guide instead of installing?** iOS ships no web-install
API; Add to Home Screen is the standard route, so Manshoor builds a visual guide
for it. After that, behavior and icon are identical to a native app.

**Desktop app vs PWA?** The same single file wrapped in a native shell: an
independent window, a system icon, no browser chrome. Auto-updates and any
external communication are explicitly disabled.

**How do I use Releases?** [Releases](https://github.com/SeyedZellollahi/Manshoor/releases)
→ pick a version → hit your OS badge in the download table.

## 🤝 Contributing & support

Bugs and ideas → [Issues](https://github.com/SeyedZellollahi/Manshoor/issues);
security matters → [SECURITY.md](SECURITY.md); builds and tests →
[CONTRIBUTING.md](CONTRIBUTING.md) and [docs/BUILD.md](docs/BUILD.md).

<div align="center">

Built with ♥ by **[SeyedZellollahi](https://github.com/SeyedZellollahi)** — released under [MIT](LICENSE).

</div>
