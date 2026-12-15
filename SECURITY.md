# Security Policy

## Supported versions

Only the latest release on `main` receives security fixes.

## Reporting a vulnerability

Please do not open a public issue. Use GitHub's private reporting:
https://github.com/MasterPandaa/Mimik-Plus/security/advisories/new

Include reproduction steps, affected version, and impact. You can expect an initial response within 7 days.

## Scope

In scope: the extension code in this repository, including capture, storage, blur/redaction, and export.
Out of scope: vulnerabilities in third-party AI providers or in browsers themselves.

## Data handling

Mimik-Plus has no backend. Guides are stored in browser-local IndexedDB. The only network call is the optional AI caption request made with the user's own API key.
