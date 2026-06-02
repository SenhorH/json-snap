# JSON Snap

A local-first JSON formatter, minifier, sorter, and diff helper.

JSON Snap is a small browser app for quickly cleaning up JSON payloads without sending data anywhere. Paste JSON, format it, minify it, sort keys, compare two payloads, copy the result, or download the output.

## Features

- Format JSON with readable indentation.
- Minify JSON for compact payloads.
- Sort object keys recursively.
- Compare two JSON values and show changed, added, and removed paths.
- Copy or download the result.
- Saves the current scratchpad locally in the browser.
- No backend, analytics, telemetry, or network requests.

## Use Locally

```bash
npm install
npm run dev
```

Then open the local Vite URL.

To build a static copy:

```bash
npm run build
```

Open `dist/index.html` or deploy the `dist` folder to any static host.

## Development

```bash
npm install
npm run lint
npm test
npm run build
```

## Privacy

JSON Snap runs entirely in your browser.

- No backend.
- No analytics.
- No telemetry.
- No remote API calls.
- No uploaded files.
- Scratchpad state is stored only in local browser storage.

## Roadmap

- Add JSON path search.
- Add optional line wrapping.
- Add schema-lite key summaries.
- Add import from local `.json` files.

