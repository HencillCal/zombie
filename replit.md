# 𝗭𝗬𝗡𝗘𝗫-𝗠𝗗 (ZYNEX-MD Bot)

## Overview
A multi-functional WhatsApp + Telegram bot built with Node.js, branded for **𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘**. The WhatsApp component uses `toxic-baileys` (rebrand of @trashcore/baileys) and the Telegram component uses `node-telegram-bot-api` and `telegraf`.

## Tech Stack
- **Runtime**: Node.js 20
- **Package Manager**: npm
- **WhatsApp**: `toxic-baileys` (sessions stored in `sessions/`)
- **Telegram**: `node-telegram-bot-api`, `telegraf`
- **Database**: lowdb (library/database/database.json) — per-user data via `global.db.data.users[sender]`
- **APIs**: apiskeith.top (AI, downloader, fun, search, translate)

## Project Structure
- `index.js` — Entry point, starts both WhatsApp and Telegram bots
- `eagle.js` — Main WhatsApp message handler (renamed from trashhandler.js)
- `zynex.js` — Global config/env loader (renamed from trashenv.js)
- `eagle/` — Plugin directory (73 plugins — all commands are plugins, no switch/case in eagle.js)
- `sessions/` — Baileys session files (renamed from trash_baileys/)
- `library/` — Shared utilities, database, menus
- `library/lib/userdb.js` — Per-user JSON storage helper
- `config.json` — Bot configuration (name, owner, prefix, token)

## Key Plugins (eagle/)
| Plugin | Commands | API |
|--------|----------|-----|
| menu.js | menu, menu_*, main/ai/fun/etc | dynamic |
| ai.js | ai, gpt, zynex, chatgpt, clearai | apiskeith.top/ai/gpt |
| gemini.js | gemini | apiskeith.top/ai/gemini |
| wormgpt.js | wormgpt, darkgpt | apiskeith.top/ai/wormgpt |
| flux.js | flux, aiimage, imagine | apiskeith.top/ai/flux |
| translate.js | translate, tr, setlang | apiskeith.top/translate |
| google.js | google, gsearch | apiskeith.top/search/google |
| meme.js | meme | apiskeith.top/fun/meme |
| joke.js | joke, jokes | apiskeith.top/fun/jokes |
| quote.js | quote, quotes | apiskeith.top/fun/quote |
| fact.js | fact, randomfact | apiskeith.top/fun/fact |
| truth.js | truth, dare | apiskeith.top/fun/truth+dare |
| ytmp3.js | ytmp3, mp3, ytsong | apiskeith.top/download/ytmp3 |
| ytmp4.js | ytmp4, ytvid, mp4 | apiskeith.top/download/ytmp4 |
| tiktok.js | tt, tiktok, tiktokdl | apiskeith.top/download/tiktokdl |
| twitter.js | twitterdl, twitter, xdl | apiskeith.top/download/twitter |
| pinterest.js | pinterestdl, pinterest | apiskeith.top/download/pinterest |
| alive.js | alive, up, uptime, botinfo | system |
| dice.js | dice, roll, 8ball | local |
| ping.js | ping2 | system |

## Per-User Data Storage
Uses `library/lib/userdb.js` which reads/writes to `global.db.data.users[sender]`.
Each user gets: `lang`, `prefix`, `notifications`, `aiHistory`, `warns`, `banned`, `settings`.

## Working apiskeith.top Endpoints
- `/ai/gpt?q=` — GPT chat
- `/ai/gemini?q=` — Gemini AI
- `/ai/flux?q=` — Image generation (returns binary)
- `/ai/wormgpt?q=` — WormGPT
- `/fun/meme` — Meme with Reddit metadata
- `/fun/jokes` — Setup + punchline
- `/fun/quote` — Quote + author
- `/fun/fact` — Random fact
- `/fun/truth` — Truth question
- `/fun/dare` — Dare challenge
- `/download/ytmp3?url=` — YouTube audio URL
- `/download/ytmp4?url=` — YouTube video URL
- `/download/tiktokdl?url=` — TikTok download
- `/download/twitter?url=` — Twitter/X media
- `/download/pinterest?url=` — Pinterest media
- `/download/spotify?url=` — Spotify download
- `/search/google?q=` — Google search results
- `/translate?text=&lang=` — Text translation

## Bot Config (config.json)
- botname: 𝘇𝘆𝗻𝗲𝘅-𝗺𝗱
- ownername: 𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘
- ownerNumber: 254717459770
- version: 2.0.0
- Telegram: t.me/Eagle1591

## Running
`node server.js` (via Start application workflow)
