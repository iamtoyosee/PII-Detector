# PII Detector

Find and redact personally identifiable information in text before you share it: support tickets, logs, email threads, or prompts you're about to paste into an AI assistant. Detection runs in your browser by default, so the text never leaves the page.

![Analyze view with emails and phone numbers highlighted](docs/screenshots/analyze.png)

## What it does

- **Live highlighting.** Paste or type and each piece of PII is marked in a color for its type as you go.
- **One-click redaction.** Switch to Redact and every highlight becomes a black bar. Copy or download the redacted text as type labels (`[EMAIL]`), solid blocks, or with the last four characters kept (`•••-•••-4567`).
- **Findings list.** Every match with its confidence score. Click one to jump to it in the document.
- **Type filters.** Turn individual detectors on or off.
- **Files.** Open or drag in `.txt`, `.csv`, `.log`, `.json`, `.md` and other text files up to 2 MB.
- **Two engines.** Run the TypeScript detectors in the browser, or point the app at your own detection API (for example a Python service with an NER model) without changing the UI.
- **Private by default.** No analytics, fonts are self-hosted, and the text you scan is never saved. Only settings go to `localStorage`.

| Redact | Detector roadmap |
|---|---|
| ![Redact view](docs/screenshots/redact.png) | ![Detectors page](docs/screenshots/detectors.png) |

## Quick start

Requires Node 22 or later.

```bash
cd web
npm install
npm run dev      # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm test` | Run the engine and redaction tests (Vitest) |
| `npm run test:watch` | Re-run tests as you edit detectors |
| `npm run lint` | Lint with oxlint |
| `npm run build` | Type-check and build to `web/dist` |

CI runs lint, tests and the build on every push and pull request.

## How it's built

The UI never calls a regex directly. It only talks to a `DetectionEngine`, and the engine can live in the browser or behind an API.

```mermaid
flowchart LR
  UI[React UI] -->|analyze text| E{DetectionEngine}
  E -->|in-browser| L[LocalEngine]
  E -->|HTTP| R[RemoteEngine]
  L --> REG[Detector registry]
  REG --> D1[email.ts]
  REG --> D2[phone.ts]
  REG --> D3[your next detector]
  R --> API[Your API, see docs/API.md]
```

```
web/src/
├── engine/                 detection logic, no React in here
│   ├── types.ts            the contract: Finding, Detector, DetectionEngine
│   ├── registry.ts         every detector, live and planned, in roadmap order
│   ├── detectors/          one file per detector
│   ├── resolve.ts          sorts findings and removes overlaps
│   ├── local.ts            runs detectors in the browser
│   ├── remote.ts           calls the HTTP API
│   └── engine.test.ts
├── lib/
│   ├── redact.ts           redaction styles and text segmentation
│   ├── samples.ts          sample documents
│   └── settings*.ts(x)     persisted settings and the active engine
├── hooks/useAnalysis.ts    debounced, race-safe analysis
├── components/             Sheet (the editor), FindingsPanel, RedactPanel…
└── pages/                  Analyze, Detectors, Engine
```

The editor is a transparent `<textarea>` laid over a backdrop that draws the same text with `<mark>` highlights. Both share one monospace font, size, line height and padding, which keeps highlights aligned with the caret while typing still feels native.

## Detectors

| Type | Status | Confirmed by |
|---|---|---|
| Email address | Live | Pattern |
| Phone number (US/Canada) | Live | Pattern, lower confidence with no separators |
| Social Security number | **Next up** | Area, group and serial range checks |
| Payment card number | Planned | Luhn checksum and issuer prefix |
| IP address (v4 and v6) | Planned | Octet range check |
| Date of birth | Planned | Nearby context word ("DOB", "born") |
| Secret or API key | Planned | Provider prefixes plus entropy |
| Bank account (IBAN) | Planned | Mod-97 checksum |
| Passport number | Planned | Nearby context word |
| Street address | Planned | Pattern plus street-suffix list |
| Person name | Planned | Name list or NER model, likely server-side |

The sample documents in the app already contain every type above, so a new detector shows up on screen as soon as it works.

### Adding a detector

1. Create `web/src/engine/detectors/<name>.ts` that returns matches for one type. `regexDetector()` in `detectors/regex.ts` handles the loop; pass a `validate` function to reject bad matches or adjust confidence.
2. In `registry.ts`, set `detect` on its entry and change `status` to `'live'`.
3. Run `npm test`. Every string in the entry's `examples` becomes a test that the detector must catch. Add negative tests to `engine.test.ts` for things it must not catch.

The Detectors page, filters and counts pick it up automatically.

## Using your own API

Set **Engine → Your detection API** in the app, or set `VITE_DETECTOR_API_URL` (see `web/.env.example`). The server needs `GET /v1/health` and `POST /v1/analyze`. [docs/API.md](docs/API.md) has the full contract and a minimal FastAPI server to start from.

## Roadmap

Beyond the detectors above, roughly in order:

- [ ] **Allowlist.** Never flag your own domains or known test values such as `555-0100` numbers. *Engine option plus a settings UI.*
- [ ] **Custom rules.** Add a regex for internal IDs (employee numbers, ticket IDs) from the UI. *Store in settings, compile into a detector.*
- [ ] **Context-aware confidence.** Raise scores when a match sits next to words like "SSN" or "card". *Shared helper in `engine/`.*
- [ ] **Findings report.** Export findings as JSON or CSV for audits. *`lib/` plus a button in the findings panel.*
- [ ] **Python engine.** Name detection with spaCy or Microsoft Presidio behind the API contract. *New `api/` folder.*
- [ ] **More file types.** PDF and DOCX text extraction in the browser.
- [ ] **Web Worker.** Move local detection off the main thread so multi-megabyte files never block typing. *Wrap `LocalEngine`.*
- [ ] **Batch mode.** Scan a folder of files and show a summary per file.
- [ ] **Browser extension.** Warn before PII gets pasted into a chat box.

## Known limitations

- Phone detection covers North American numbers only.
- The email pattern covers the common format, not all of RFC 5322.
- Pattern-based detection can't find names reliably. That needs a model.
- Files over 2 MB are rejected to keep the editor responsive.
- Detectors run on the main thread, so every pattern must run in linear time. A performance test in `engine.test.ts` enforces this on 200,000-character inputs.
