---
name: Baileys browser API
description: How to set the browser fingerprint in Baileys v7 (whiskeysockets).
---

# Baileys Browser API

**Rule:** Use `Browsers.ubuntu('Desktop')` for the `browser` option in `makeWASocket`.

**Why:** The old `@ostyado/baileys` fork exposed `Browsers` as a plain function (`Browsers('Chrome')`). Official `@whiskeysockets/baileys` v7 uses an object with named presets: `Browsers.ubuntu()`, `Browsers.macOS()`, `Browsers.windows()`, `Browsers.baileys()`, `Browsers.android()`, `Browsers.appropriate()`.

**How to apply:**
```js
const conn = makeWASocket({
    browser: Browsers.ubuntu('Desktop'),
    ...
});
```
Never use `Browsers('Chrome')` or `Browsers.chrome()` — neither exists in v7.
