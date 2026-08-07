---
name: Baileys browser API
description: Compatibility note for the current @ostyado/baileys browser configuration.
---

Use `Browsers('Chrome')` with the current `@ostyado/baileys` 2.x API. The older `Browsers.ubuntu('Chrome')` form is not available and causes the session watcher to fail before connecting.

**Why:** The package's current export is a callable function that builds the browser tuple from the runtime platform; it no longer exposes an `ubuntu` method.

**How to apply:** When upgrading Baileys, inspect the exported `Browsers` API and keep the connection configuration aligned with the installed package rather than copying examples for older Baileys releases.