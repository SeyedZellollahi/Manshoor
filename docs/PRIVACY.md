# Privacy Statement — حریم خصوصی

Manshoor has **no server, no account, no telemetry**. This page states
exactly what happens to data in every feature.

| Feature | Where it runs | Data leaves your device? |
| --- | --- | --- |
| Config parsing / analysis / history | locally (browser or shell) | ❌ never |
| QR / barcode studio, generators | locally | ❌ never |
| Settings & UI personalization | `localStorage` only | ❌ never |
| TCP ping / DNS check (Network page) | your device → tested endpoint | endpoint sees the probe only |
| IP geolocation (Network page) | your device → public geo API | queries that API like any visit |
| «Fetch from web» subscription tab | your browser → the URL you typed | the target server sees the request |
| Relay mode for blocked URLs | your browser → public CORS relay | the relay sees the URL (opt-in, default off) |
| PWA service worker | same-origin cache only | ❌ never touches cross-origin traffic |

Deletion: the analyzer's **History → Clear** wipes stored analyses; clearing
site data removes everything (history, settings, caches). The app never
embeds IDs, fingerprints, or phone-home logic — the source is one readable
HTML file you can audit end-to-end.
