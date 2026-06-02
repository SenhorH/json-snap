# Contributing

Thanks for improving JSON Snap.

## Local Setup

```bash
npm install
npm run lint
npm test
npm run build
```

## Guidelines

- Keep the app local-first.
- Do not add telemetry, analytics, backend calls, or remote JSON processing.
- Add utility tests for parser, formatter, sorter, and diff changes.
- Keep the UI compact and usable on laptop and mobile screens.
- Update the README when behavior or commands change.

## Commit Style

Short conventional commit messages are preferred:

```text
feat: add JSON path search
fix: preserve textarea drafts safely
docs: document static hosting
```

