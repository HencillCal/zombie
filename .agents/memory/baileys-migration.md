---
name: Baileys migration
description: Migration from @ostyado/baileys@2.x to @whiskeysockets/baileys@7.x — what changed, what was removed, and how to handle it.
---

# Baileys Migration: @ostyado → @whiskeysockets v7

**Rule:** Use `@whiskeysockets/baileys` (v7.x). The `@ostyado/baileys` fork is gone from the project.

**Why:** The old `@ostyado/baileys` was a fork needed because `@whiskeysockets/baileys` was temporarily blocked by Replit's security firewall (CVE on `protobufjs@7.5.4`). v7 no longer carries that dependency issue and is now installable cleanly.

## Key API changes v6→v7

| Old | New |
|-----|-----|
| `Browsers('Chrome')` | `Browsers.ubuntu('Desktop')` |
| `makeInMemoryStore` | Removed — project uses `createToxxicStore` from `./tele/basestore` instead |
| `downloadAndSaveMediaMessage` | Removed from package — defined manually on `conn` in index.js |
| `makeWaconnet` | Not in v7, use `makeWASocket` |
| `WAconnet` / `isBaileys` / etc. | Legacy types removed; strip from imports |

## What still works
All core functions exist: `makeWASocket`, `proto`, `Browsers`, `getContentType`, `useMultiFileAuthState`, `fetchLatestBaileysVersion`, `makeCacheableSignalKeyStore`, `DisconnectReason`, `jidDecode`, `generateWAMessageFromContent`, `downloadContentFromMessage`, `generateWAMessage`, `generateWAMessageContent`, `generateForwardMessageContent`, `generateMessageID`, `generateMessageIDV2`, `delay`, `areJidsSameUser`, `prepareWAMessageMedia`, `jidNormalizedUser`, `WA_DEFAULT_EPHEMERAL`, `getAggregateVotesInPollMessage`, `WAMessageStatus`, `WAProto`, `BufferJSON`, `URL_REGEX`, `getStream`, `downloadMediaMessage`.

**How to apply:** When adding new Baileys imports, destructure only from `require('@whiskeysockets/baileys')`. Never add back `@ostyado/baileys`.
