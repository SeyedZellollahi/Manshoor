# Security Policy — منشور

## Reporting a vulnerability
Please open a [security advisory](https://github.com/SeyedZellollahi/Manshoor/security/advisories/new)
or contact the maintainer via the GitHub profile. Do **not** open a public
issue for anything exploitable. Expect an initial response within 72 hours.

## Security model of Manshoor
- **No backend.** Every feature runs locally in your browser or in the
  desktop/mobile shell. Nothing is uploaded anywhere.
- **No telemetry, no analytics, no trackers.** There is no third-party script
  at all (the only network dependency is the optional Vazirmatn font from CDN;
  the app renders identically without it).
- **Storage scope.** Analyses, history and UI preferences live in
  `localStorage` of the app origin only. "Private mode" keeps temporary work
  out of history.
- **Network features are explicit.** DNS/TCP health checks, IP geolocation and
  the subscription fetch run only when you press their buttons; with relay
  mode disabled (default) all requests go directly from your device.
- **Service worker scope.** `sw.js` caches only same-origin app assets; it
  never intercepts or rewrites cross-origin traffic.

## Supported versions
| Version | Supported |
| --- | --- |
| 0.9.x | ✅ |
| < 0.9 | ❌ |
