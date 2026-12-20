# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability, privacy issue, or accidental leak of restricted material in NerdHub, please open a **private GitHub Security Advisory** on this repository rather than filing a public issue.

Include:
- The affected route or file path
- Minimal reproduction steps
- Any potential impact on learner data or privacy

## Privacy & Security Model

- **Local-first by default:** Learners can use NerdHub signed out; progress stays in browser `localStorage`.
- **Optional Google sign-in:** Cloud sync uses Firebase Auth and Firestore security rules tested against the Firestore emulator (`tools/rules-test/`).
- **BYO-key AI doubt drawer:** Students supply their own API keys stored locally in their browser (`shared/ai/keyStore.js`); keys are never persisted on NerdHub servers.
- **Same-origin analytics proxy:** `functions/e/[[path]].js` forwards EU PostHog requests while stripping cookies, referers, and non-token auth headers.
- **CSP headers:** Route-level Content Security Policies live in `_headers`, including a SHA-256-pinned sandbox policy for `/oppe/*`.
