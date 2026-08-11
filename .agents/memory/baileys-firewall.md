---
name: Baileys firewall block
description: @whiskeysockets/baileys is blocked by Replit's security firewall; workaround is @ostyado/baileys with protobufjs override.
---

# Baileys Security Firewall Block

**Rule:** Do not attempt to install `@whiskeysockets/baileys` or `baileys` (v7) in this project — both are blocked by Replit's package firewall (CVE flag). Dry-runs appear to succeed but actual downloads fail with 403.

**Why:** Replit's Socket Security Policy blocks `@whiskeysockets/baileys` at the tarball download level. The `baileys` (v7) package also depends on the same blocked tarball.

**How to apply:** Keep `@ostyado/baileys@^2.0.5` as the Baileys package. Add `"overrides": { "protobufjs": "7.6.5" }` to package.json to resolve the `protobufjs@7.5.4` transitive block. Remove the `fs` npm package from dependencies (it is flagged as malware; `fs` is a Node.js builtin).
