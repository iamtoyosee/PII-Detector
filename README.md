# PII Highlighter

A simple client-side tool that detects and highlights Personally Identifiable Information (PII) in text.

## Features

- Real-time highlighting of PII as you type
- Detects emails and phone numbers
- Counter showing number of PII items detected
- Fully client-side (no data sent to servers)

## Supported PII Types

| Type | Example |
|------|---------|
| Email | `user@example.com` |
| Phone | `(555) 123-4567`, `+1 555-123-4567` |

## Usage

1. Open `index.html` in a browser
2. Type or paste text into the input box
3. PII items will be highlighted in yellow
4. Counter below shows total items detected

## Tech Stack

- HTML5
- Tailwind CSS (via CDN)
- Vanilla JavaScript

## How It Works

Uses a textarea with a backdrop overlay technique:
- Text is entered in a transparent textarea
- A div behind it mirrors the content with `<mark>` tags around matches
- Regex patterns detect emails and phone numbers

## Limitations

- Phone regex may not catch all international formats
- Email regex follows common patterns but isn't RFC 5322 compliant
- No detection for: SSN, credit cards, addresses, names, etc.
