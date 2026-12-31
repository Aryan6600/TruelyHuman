# Security Policy

## Supported Versions

TruelyHuman is actively maintained on the default branch (`main`).

| Version | Supported |
| --- | --- |
| `1.0.x` (`main`) | Yes |
| Older snapshots | No |

## Known Security Considerations

As documented in `README.md`, rich-text HTML submitted through the article writer is currently rendered unescaped (`<%- article.body %>`) without server-side HTML sanitization. Contributors should keep this limitation in mind and avoid exposing the writer to untrusted users until server-side sanitization is implemented.

## Reporting a Vulnerability

Do **not** open a public GitHub issue for security vulnerabilities.

Instead, report suspected vulnerabilities privately using GitHub Private Vulnerability Reporting:

- https://github.com/Aryan6600/TruelyHuman/security/advisories/new

*(If private advisories are not yet enabled in the repository settings, contact the maintainer privately through their GitHub profile at https://github.com/Aryan6600 without posting exploit details publicly.)*

When submitting a report, please include:

- A clear summary of the issue and potential impact.
- Affected routes, files, or components.
- Steps to reproduce or a minimal proof of concept.
- Any suggested mitigation or fix, if you have one.

## Responsible Disclosure Guidelines

- Give the maintainer reasonable time to investigate and address the issue before disclosing details publicly.
- Do not access, alter, or delete data that does not belong to you, and avoid disruptive testing against shared or hosted environments.
- Good-faith reports are appreciated; we will coordinate disclosure details once a fix is ready.
