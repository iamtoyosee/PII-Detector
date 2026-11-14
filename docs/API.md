# Detection API contract

The web app can run detection in the browser or call an HTTP API. Any server that implements the two routes below works with the **Engine → Your detection API** setting. The TypeScript source of truth for these shapes is [`web/src/engine/types.ts`](../web/src/engine/types.ts); keep the two in sync.

## Conventions

- JSON in, JSON out, UTF-8.
- `start` and `end` are **UTF-16 code unit** offsets, the same as JavaScript string indexes. `end` is exclusive, so `text.slice(start, end)` returns the match. Python indexes by code point, so text containing emoji or other characters outside the BMP needs converting (see the note at the end).
- Findings in a response must be **sorted by `start` and must not overlap**. The UI draws them as consecutive highlight spans.
- The server must send CORS headers allowing the app's origin (`http://localhost:5173` in development).

## `GET /v1/health`

Tells the UI the API is up and which types it can detect.

```json
{
  "ok": true,
  "message": "Python engine with 4 detectors",
  "liveTypes": ["EMAIL", "PHONE", "SSN", "CREDIT_CARD"]
}
```

## `POST /v1/analyze`

### Request

| Field | Type | Required | Notes |
|---|---|---|---|
| `text` | string | yes | The document to scan. |
| `types` | `EntityType[]` | no | Only run these detectors. Omit to run all. |
| `minConfidence` | number, 0 to 1 | no | Drop findings below this score. Default 0. |

```json
{ "text": "Email jo@acme.com", "types": ["EMAIL", "PHONE"], "minConfidence": 0.5 }
```

### Response `200`

```json
{
  "findings": [
    {
      "id": "EMAIL-6-0",
      "type": "EMAIL",
      "start": 6,
      "end": 17,
      "text": "jo@acme.com",
      "confidence": 0.95,
      "detector": "email-regex"
    }
  ],
  "stats": { "durationMs": 1.8, "characters": 17, "countsByType": { "EMAIL": 1 } },
  "engine": "remote"
}
```

| Finding field | Meaning |
|---|---|
| `id` | Unique within this response. The UI uses it for selection. |
| `type` | One of the entity types below. |
| `text` | Must equal `text[start:end]`. The UI drops findings where it doesn't. |
| `confidence` | 0 to 1. Validated matches (checksums, context words) should score higher than pattern-only ones. |
| `detector` | Free-form name of what produced it, for debugging. |

### Errors

Return a non-2xx status with a JSON body. The UI shows the status code and keeps the last good result on screen.

```json
{ "error": "text exceeds 1,000,000 characters" }
```

## Entity types

`EMAIL`, `PHONE`, `SSN`, `CREDIT_CARD`, `IP_ADDRESS`, `DATE_OF_BIRTH`, `API_KEY`, `IBAN`, `PASSPORT`, `STREET_ADDRESS`, `PERSON_NAME`

Adding a new type means adding it to `EntityType` in `types.ts`, giving it a color in `web/src/lib/entityStyle.ts`, and listing it in `registry.ts`.

## Minimal Python server

A starting point with FastAPI. It returns the right shapes; the detection itself is yours to write.

```python
# pip install fastapi uvicorn
# uvicorn server:app --reload --port 8000
import re, time
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_methods=["*"], allow_headers=["*"])

EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")

class AnalyzeRequest(BaseModel):
    text: str
    types: list[str] | None = None
    minConfidence: float = 0

@app.get("/v1/health")
def health():
    return {"ok": True, "message": "Python engine with 1 detector", "liveTypes": ["EMAIL"]}

@app.post("/v1/analyze")
def analyze(req: AnalyzeRequest):
    t0 = time.perf_counter()
    findings = []
    if req.types is None or "EMAIL" in req.types:
        for i, m in enumerate(EMAIL.finditer(req.text)):
            findings.append({"id": f"EMAIL-{m.start()}-{i}", "type": "EMAIL", "start": m.start(),
                             "end": m.end(), "text": m.group(), "confidence": 0.95, "detector": "email-regex"})
    findings = [f for f in findings if f["confidence"] >= req.minConfidence]
    counts = {}
    for f in findings:
        counts[f["type"]] = counts.get(f["type"], 0) + 1
    return {"findings": findings, "engine": "remote",
            "stats": {"durationMs": (time.perf_counter() - t0) * 1000, "characters": len(req.text), "countsByType": counts}}
```

**Offsets in Python:** `m.start()` counts code points. If the text has characters outside the BMP (most emoji), convert before returning, for example with `len(text[:i].encode("utf-16-le")) // 2`.
