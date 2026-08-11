---
name: Baileys migration
description: History of the Baileys package switch and why we reverted back to @ostyado/baileys.
---

# Baileys: Stay on @ostyado/baileys@2.0.5

**Rule:** Use `@ostyado/baileys@2.0.5`. Do NOT switch to `@whiskeysockets/baileys` v7.

**Why:** `@whiskeysockets/baileys` v7 generates pairing codes that WhatsApp rejects with "incorrect code" errors. The `@ostyado/baileys@2.0.5` fork has a patched pairing code flow that works reliably with the current WhatsApp pairing API.

## @ostyado/baileys API specifics

| Setting | Value |
|---------|-------|
| `browser` | `Browsers('Chrome')` — plain function call, NOT `Browsers.ubuntu('Desktop')` |
| Package | `@ostyado/baileys@^2.0.5` |
| `makeInMemoryStore` | Available and importable from this package |

## What to avoid
- `@whiskeysockets/baileys` any version — pairing codes fail with "incorrect code" on WhatsApp
- `Browsers.ubuntu()` / `Browsers.macOS()` / `Browsers.windows()` — these are v7 API, not in @ostyado fork

**How to apply:** Every `require('baileys')` in the project must use `require('@ostyado/baileys')`. The `Browsers` import must be called as `Browsers('Chrome')`.
