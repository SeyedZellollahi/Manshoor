# Changelog — منشور / Manshoor

All notable changes are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) · SemVer.

## [0.9.1] — 2026-12-02

### Added — PWA & distribution
- Full PWA: `manifest.webmanifest`, offline-first service worker (`sw.js`) with
  network-first navigation + stale-while-revalidate assets and versioned caches.
- Header **Install App** button: native install flow on Android/desktop
  (beforeinstallprompt), rich Add-to-Home-Screen guide on iOS/iPadOS,
  and automatic hiding inside the installed app (standalone detection,
  persisted flag, display-mode tracking).
- Icon system generated from the master prism logo: SVG `any` + `maskable`,
  Apple touch icon (SVG for modern iOS + PNG 180 fallback), favicon set,
  multi-resolution Windows `.ico`, 1024 px desktop master.
- Desktop installers (Electron): Windows NSIS installer + portable,
  macOS DMG + ZIP, Linux AppImage + DEB + RPM.
- Android APK via a Bubblewrap Trusted Web Activity pipeline.
- GitHub Actions: `pages.yml` (automatic GitHub Pages deploy) and
  `release.yml` (manual dispatch build matrix → polished release with a
  per-OS download badge table).

### Added — analyzer
- **Merged input card** with three tabs: Text / File / Web.
- Text-forensics **ingest engine**: HTML pages (tag stripping + link harvest),
  markdown fenced blocks, CSV tables (quoted-field parser → URI → model),
  free-text link harvesting, depth-guarded orchestration over the core parser.
- File engine: UTF-8 / UTF-16LE|BE (BOM + null-byte heuristic) /
  windows-1252 decoding, per-file format attribution and report strip,
  multi-file batches (12 × 20 MB), drag & drop.

### Added — UI personalization
- Settings panel: theme (dark/light/system), 8 accent presets + custom color
  with auto-derived gradient partner, UI font, font scale, density,
  corner radius, glass blur, aurora background, motion toggle — all
  persisted and applied flash-free before first paint.

### Improved
- Header layout hardening for 360–410 px viewports; safe-area handling.
- Radius/blur/density wired to CSS variables across the design system.
- Test harness now vendors its references locally (`test/refs/`).

## [0.9.0] — 2026-11
- Single-file analyzer with 20+ protocol parsers, Clash/sing-box/v2ray YAML+JSON
  in/out, QR & barcode studio, X25519/Reality tooling, MASQUE generator,
  health engine (TCP ping, DNS), subscription generator, history, bilingual UI.
