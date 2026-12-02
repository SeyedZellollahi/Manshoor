# Contributing to Manshoor — منشور

First, thank you. Manshoor is a single-file, offline-first tool and that
constraint shapes every contribution: **the shipped app stays exactly one
HTML file** (`Manshoor.html`), built from modular sources by one command.

## Repository layout
```
parts/            app sources (HTML head/body + JS engines j00…j18)
  p00_head.html   <head> + entire design system
  p02_body.html   markup of every page/modal
  j00_core.js     i18n, storage, utilities, brand
  j04_protocols.js  protocol parsers + ingest engine
  …               one module per domain (QR, net, generators, UI pages)
assemble.sh       concatenates parts → download/Manshoor.html (+ vendored jsQR)
test/             node test suite (48 checks incl. bit-exact QR/Code128 refs)
```

## Development loop
```bash
bash assemble.sh          # rebuild the single file
node test/run_tests.js    # must stay 48/48 green
# then open download/Manshoor.html, or serve it:
python3 -m http.server 8090 --directory download   # http://localhost:8090
```
Keep engine code (`j0x`) DOM-free where possible — node tests import them.
UI parts (`j1x`) may use `$`, `t()` helpers from core.

## Ground rules
1. **No new runtime dependencies.** The browser build may gain a vendored,
   license-compatible library only if it is concatenated in `assemble.sh`.
2. **Bilingual UI.** Every user-visible string goes through `C.I18N`
   (`fa` **and** `en` dicts in `j00_core.js`). RTL/LTR-safe markup only.
3. **Privacy is absolute.** No fetch/telemetry on load; network calls only on
   explicit user action; relay mode stays opt-in.
4. **Style.** Match surrounding code: 2-space indent, no semicolon-free
   experiments, `"use strict"` IIFE modules, comments explain *why*.
5. **PWA discipline.** If you add an asset that must work offline, add it to
   `CORE` in `sw.js`, bump `VERSION` there, and reference it from the manifest
   only if it is an install surface (icons/manifest).

## Commits & PRs
- Conventional commits: `feat(analyzer): …`, `fix(pwa): …`, `docs(readme): …`.
- One logical change per PR; include before/after screenshots for UI work.
- CI must pass; the release pipeline (`release.yml`) runs **manually** via
  *Actions → Build installers & release → Run* — do not commit-release.

## Reporting bugs
Attach: browser/OS, the exact input (redact credentials), console output,
and the smart-badge format the analyzer reported. Security issues → see
SECURITY.md.
