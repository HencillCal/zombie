---
name: API base URL
description: Eagle plugin API base URL is api.brokenvzn.de5.net/api/; response format uses ok/answer fields not status/result.
---

# Eagle Plugin API Base URL

**Rule:** All eagle plugin HTTP calls use `https://api.brokenvzn.de5.net/api/` as the base URL.

**Why:** The project was migrated from `apiskeith.top` which went offline. The new API is `api.brokenvzn.de5.net`.

**Response format differences from old API:**
- AI endpoints: `data.answer` (not `data.result`), `data.ok` (not `data.status`)
- YT search: `data.results[]` array (not `data.result[]`)
- Music/Spotify: `data.spotify.results[]` with `{title, artist, album, artwork}` fields
- Bible: switched to `bible-api.com` (GET `/<reference>`) — `data.text`, `data.reference`, `data.translation_name`, `data.verses[]`

**Working confirmed endpoints:**
- `/api/ai/gpt?q=` — general AI chat
- `/api/ai/gemini?q=` — Gemini AI
- `/api/yt/search?q=` — YouTube search
- `/api/music/search?q=` — Spotify/music search
- `/api/google?q=` — Google search
- `/api/social/instagram?username=` — Instagram lookup
- `/api/ai/edit` — AI image edit (needs url+prompt params)
- `/api/ai/image` — AI image generation

**How to apply:** When adding new API calls to eagle plugins, use `https://api.brokenvzn.de5.net/api/<path>` and parse `data.answer` / `data.ok` for AI endpoints.
