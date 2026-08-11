---
name: Universal send patch
description: conn.sendMessage is monkey-patched in eagle.js to auto-inject footer + fkontak vcard quote on all outgoing messages to the current chat.
---

# Universal Send Patch

**Rule:** `conn.sendMessage` is patched inside `eagle.js` (right after `fkontak` is built) to automatically:
1. Append `> 𝗭𝗬𝗡𝗘𝗫-𝗠𝗗 © 𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘` to every outgoing `text` or `caption` field.
2. Set `{ quoted: fkontak }` on every outgoing message that has no existing quote.

**Why:** Individual plugins use `conn.sendMessage` directly (not `reply()`). Patching at the transport layer means all plugins get branding automatically with zero per-plugin changes.

**How it works:**
- `conn._origSendMessage` stores the real function (set once, survives hot-reloads because eagle.js cache is busted per-message).
- The patch only injects for `jid === m.chat` (current conversation) to avoid polluting system messages or other sessions.
- Guards against double-injection by checking for `𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘` in existing text.

**fkontak key must have an `id`:** Baileys uses `quoted.key.id` as `stanzaId`. Without it the quote bubble never renders. The id is generated as `'ZXMD' + Date.now().toString(36) + random` on each message.
