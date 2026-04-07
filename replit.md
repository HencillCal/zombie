# TrashTele (Trashcore Bot)

## Overview
A multi-functional WhatsApp + Telegram bot built with Node.js. The WhatsApp bot uses the Baileys library (`@trashcore/baileys`) and the Telegram component uses `node-telegram-bot-api` and `telegraf`.

## Tech Stack
- **Runtime**: Node.js 20
- **Package Manager**: npm
- **WhatsApp**: `@trashcore/baileys`
- **Telegram**: `node-telegram-bot-api`, `telegraf`
- **Database**: `lowdb` (JSON-based, stored in `library/database/database.json`)
- **Web Framework**: `express` (minimal, for keep-alive)

## Project Structure
- `index.js` - Main entry point; initializes WhatsApp and Telegram bots
- `server.js` - Process wrapper that auto-restarts `index.js` on crash
- `trashhandler.js` - Core message handling and command routing
- `trashenv.js` - Global environment/config variables
- `config.json` - Bot configuration (prefix, bot name, Telegram token, owner ID)
- `trashplugs/` - Plugin directory with individual command implementations
- `library/lib/` - Utility functions, database adapters, media helpers
- `library/database/` - Persistent JSON data files
- `tele/` - Telegram store logic

## Configuration
- `config.json` holds `prefix`, `public`, `BotName`, `BOT_TOKEN` (Telegram), and `OWNER_ID`
- Environment variable `BOT_TOKEN` overrides the config file value
- WhatsApp session stored in the `trashsession/` directory (auto-created on first run)

## Workflow
- **Start application**: `node server.js` (console output)
- The bot requires a WhatsApp pairing via Telegram to authenticate

## Notes
- No frontend — this is a pure bot service
- Auto-restart on crash handled by `server.js`
