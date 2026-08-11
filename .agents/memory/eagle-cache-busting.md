---
name: Eagle.js cache busting
description: eagle.js require cache is deleted on every incoming message so edits take effect immediately without restarting.
---

# Eagle.js Cache Busting

**Rule:** In `index.js` message handler, always delete the eagle.js require cache before loading it.

**Why:** Node.js `require()` caches modules after the first load. The hot-reload watcher only watched `index.js` itself, not `eagle.js`. So any edit to `eagle.js` was silently ignored until a full process kill — even a workflow restart through the file-watcher path didn't help.

**How to apply:**
```js
const _eaglePath = require.resolve('./eagle.js');
delete require.cache[_eaglePath];
require(_eaglePath)(conn, m, chatUpdate, store);
```
This pattern is already in place in `index.js`. Do not replace it with a plain `require('./eagle.js')` call.
