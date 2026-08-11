

const { makeWASocket, getContentType, useMultiFileAuthState, fetchLatestBaileysVersion, Browsers, makeCacheableSignalKeyStore, DisconnectReason, jidDecode, generateWAMessageFromContent, downloadContentFromMessage } = require('@ostyado/baileys');
const pino = require('pino')
const chalk = require('chalk')
const { Telegraf, Markup } = require("telegraf");
const { exec } = require('child_process')
const startTime = Date.now();
const { Boom } = require('@hapi/boom');
const readline = require('readline');
const path = require('path')
const cfonts = require('cfonts');
const fs = require('fs')
const _ = require('lodash');
const yargs = require('yargs/yargs');
const listcolor = ['cyan', 'magenta', 'green', 'yellow', 'blue'];
const randomcolor = listcolor[Math.floor(Math.random() * listcolor.length)];
const { color, bgcolor } = require('./library/lib/color.js');
const {
    databaseProxy,
    sessionDbContext,
    loadDefaultDatabase,
    getSessionDatabase,
    getAllSessionDatabases
} = require('./library/lib/sessiondb');
global.db = databaseProxy;
global.DATABASE = global.db;
global.loadDatabase = loadDefaultDatabase;
loadDefaultDatabase();

setInterval(async () => {
    const databases = [require('./library/lib/sessiondb').defaultDb, ...getAllSessionDatabases()];
    await Promise.all(databases.map(async db => {
        if (db?.data) await db.write().catch(() => {});
    }));
}, 30 * 1000);

const { imageToWebp,
    videoToWebp,
    writeExifImg,
    writeExifVid
} = require('./library/lib/exif');
const FileType = require('file-type');
const TelegramBot = require('node-telegram-bot-api');
const NodeCache = require('node-cache');
const axios = require('axios');
const speed = require("performance-now")
const moment = require("moment-timezone");
const crypto = require('crypto')
const createToxxicStore = require('./tele/basestore');
// Per-session stores are created inside startWhatsAppBot — no shared global store
const settings = require("./config.json")

// Load JSON config
const config = JSON.parse(fs.readFileSync("./config.json"));

// Replace BOT_TOKEN placeholder with env var
const BOT_TOKEN = process.env.BOT_TOKEN || config.BOT_TOKEN;

console.log("Bot Name:", config.BotName);
console.log("Token Loaded:", BOT_TOKEN ? "✅ Yes" : "❌ No");
const adminFilePath = './adminID.json';
let OWNER_ID = settings.OWNER_ID

// Item 4: Clear any existing webhook/session upfront to prevent 409 Conflict on startup
const bot = new TelegramBot(BOT_TOKEN, { polling: false });
(async () => {
    try {
        await bot.deleteWebHook({ drop_pending_updates: true });
        console.log('[Telegram] Webhook cleared. Starting polling...');
    } catch (e) {
        console.warn('[Telegram] Could not clear webhook (non-fatal):', e.message);
    }
    try {
        await bot.startPolling();
        console.log('[Telegram] Polling started.');
    } catch (e) {
        console.error('[Telegram] Failed to start polling:', e.message);
    }
})();

let _tgRecovering = false;
let _tg409Count = 0;
let _tg409LastTime = 0;
bot.on('polling_error', async (err) => {
    const is409 = err.message && err.message.includes('409');
    if (is409) {
        if (Date.now() - _tg409LastTime > 120000) _tg409Count = 0;
        _tg409Count++;
        _tg409LastTime = Date.now();
        if (_tgRecovering) return;
        _tgRecovering = true;
        const delay = Math.min(10000 * _tg409Count, 60000);
        console.warn(`[Telegram] 409 Conflict — another instance detected. Recovering in ${delay / 1000}s...`);
        try { await bot.stopPolling(); } catch {}
        setTimeout(async () => {
            try {
                const _c = new TelegramBot(BOT_TOKEN, { polling: false });
                await _c.deleteWebHook({ drop_pending_updates: true });
                try { await _c.close(); } catch {}
            } catch {}
            await new Promise(r => setTimeout(r, 2000));
            try { await bot.startPolling({ restart: true }); } catch {}
            _tgRecovering = false;
        }, delay);
    } else {
        console.error('[Telegram] Polling error:', err.message);
    }
});
const pairingCodes = new NodeCache({ stdTTL: 3600, checkperiod: 600 });
const requestLimits = new NodeCache({ stdTTL: 120, checkperiod: 60 }); // Store request counts for 2 minutes
let connectedUsers = {}; // Maps chat IDs to phone numbers
const activeWASessions = new Set(); // Tracks currently live WA connections
const activeConns = new Map(); // Maps phoneNumber → live conn object
const pairingCallbacks = new Map(); // Maps phoneNumber → { onPairingCode, onConnected, onPairingFailed, onLoggedOut }
const pendingBroadcasts = new Map(); // Stores pending broadcast confirmations
const pendingConnections = new Map(); // Tracks /connect timeouts per chatId
const trashdev = '254788460895@s.whatsapp.net';
const connectedUsersFilePath = path.join(__dirname, 'cUsers.json');
const { smsg, formatp, tanggal, formatDate, getTime, isUrl, sleep, clockString, runtime, fetchJson, getBuffer, jsonformat, format, parseMention, getRandom, getGroupAdmins } = require('./library/lib/function.js')
// Load connected users from the JSON file
function loadConnectedUsers() {
    if (fs.existsSync(connectedUsersFilePath)) {
        const data = fs.readFileSync(connectedUsersFilePath);
        connectedUsers = JSON.parse(data);
    }
}

// Save connected users to the JSON file
function saveConnectedUsers() {
    fs.writeFileSync(connectedUsersFilePath, JSON.stringify(connectedUsers, null, 2));
}

// Returns the Telegram chatId that owns a given phone number, or null if unowned
function getSessionOwner(phoneNumber) {
    for (const [chatId, sessions] of Object.entries(connectedUsers)) {
        if (Array.isArray(sessions) && sessions.some(s => s.phoneNumber === phoneNumber)) {
            return String(chatId);
        }
    }
    return null;
}

// Perform the actual session deletion and notify the user
async function performDelete(notifyChatId, phoneNumber, ownerChatId) {
    const sessionPath = path.join(__dirname, 'sessions', `session_${phoneNumber}`);
    try {
        if (fs.existsSync(sessionPath)) fs.rmSync(sessionPath, { recursive: true, force: true });
        const ownerKey = String(ownerChatId);
        if (connectedUsers[ownerKey]) {
            connectedUsers[ownerKey] = connectedUsers[ownerKey].filter(u => u.phoneNumber !== phoneNumber);
            if (connectedUsers[ownerKey].length === 0) delete connectedUsers[ownerKey];
        }
        saveConnectedUsers();
        bot.sendMessage(notifyChatId, `✅ Session for *${phoneNumber}* has been deleted.`, { parse_mode: 'Markdown' });
    } catch (e) {
        bot.sendMessage(notifyChatId, `❌ Failed to delete: ${e.message}`);
    }
}

let isFirstLog = true;

// Cached Baileys version — fetched once, reused by all sessions/reconnects
let _baileysVersion = null;

// Per-phone NodeCache for message retries — reused across reconnects, never duplicated
const msgRetryCounterCaches = new Map();

// Max consecutive reconnect attempts before giving up on a dead session
const MAX_RECONNECTS = 2;
const startingWASessions = new Set();
const scheduledWASessionStarts = new Set();

function makeBioText() {
    const up = process.uptime();
    const d   = Math.floor(up / 86400);
    const h   = Math.floor((up % 86400) / 3600);
    const min = Math.floor((up % 3600) / 60);
    const sec = Math.floor(up % 60);
    const pad = n => String(n).padStart(2, '0');
    const uptime = `${d}d ${pad(h)}h ${pad(min)}m ${pad(sec)}s`;
    const now = moment().tz('Africa/Nairobi');
    const botName = global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗';
    return `⚡ ${botName} | ⏱ ${uptime} | 📅 ${now.format('DD/MM/YY')} | 🕐 ${now.format('HH:mm:ss')}`;
}

async function startWhatsAppBot(phoneNumber, telegramChatId = null, reconnectCount = 0) {
    if (activeWASessions.has(phoneNumber) || startingWASessions.has(phoneNumber)) {
        return activeConns.get(phoneNumber) || null;
    }
    startingWASessions.add(phoneNumber);
    const sessionPath = path.join(__dirname, 'sessions', `session_${phoneNumber}`);
    let bioInterval = null;

    if (!fs.existsSync(sessionPath)) {
        console.log(`Session directory does not exist for ${phoneNumber}.`);
        startingWASessions.delete(phoneNumber);
        return;
    }

    let sessionDb;
    try {
        sessionDb = await getSessionDatabase(phoneNumber);
    } catch (error) {
        startingWASessions.delete(phoneNumber);
        throw error;
    }

    // Cache Baileys version — only one HTTP fetch per process lifetime
    if (!_baileysVersion) {
        const { version, isLatest } = await fetchLatestBaileysVersion();
        _baileysVersion = version;
        console.log(`Using Baileys version: ${version} (Latest: ${isLatest})`);
    }
    const version = _baileysVersion;

    // Per-session store — isolates each connection's contacts/messages from others
    const store = createToxxicStore(`./store/${phoneNumber}`, {
        logger: pino().child({ level: 'silent', stream: 'store' })
    });

    const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

    // Reuse cache across reconnects instead of creating a new one every time
    if (!msgRetryCounterCaches.has(phoneNumber)) {
        msgRetryCounterCaches.set(phoneNumber, new NodeCache());
    }
    const msgRetryCounterCache = msgRetryCounterCaches.get(phoneNumber);

    const conn = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        browser: Browsers('Chrome'),
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "fatal" }).child({ level: "fatal" })),
        },
        markOnlineOnConnect: true,
        generateHighQualityLinkPreview: true,
        msgRetryCounterCache,
        defaultQueryTimeoutMs: undefined,
        keepAliveIntervalMs: 10_000,
        retryRequestDelayMs: 2000,
    });
    conn.sessionDb = sessionDb;
    store.bind(conn.ev);
conn.decodeJid = (jid) => {
        if (!jid) return jid;
        if (/:\d+@/gi.test(jid)) {
            let decode = jidDecode(jid) || {};
            return decode.user && decode.server && `${decode.user}@${decode.server}` || jid;
        } else return jid;
    };
    // Check if session credentials are already saved
    if (state.creds.registered) {
        await saveCreds();
        console.log(`Session credentials reloaded successfully for ${phoneNumber}!`);
    } else {
        // If credentials aren't registered and this is a reconnect attempt,
        // the pairing window expired — clean up the empty session and stop looping.
        if (reconnectCount > 0) {
            console.log(`[${phoneNumber}] Credentials not registered after reconnect. Cleaning up incomplete session.`);
            startingWASessions.delete(phoneNumber);
            try {
                const sp = path.join(__dirname, 'sessions', `session_${phoneNumber}`);
                if (fs.existsSync(sp)) fs.rmSync(sp, { recursive: true, force: true });
            } catch {}
            const _pcb = pairingCallbacks.get(phoneNumber);
            if (_pcb?.onPairingFailed) {
                _pcb.onPairingFailed(new Error('Pairing timed out. Please try again.'));
            } else if (telegramChatId) {
                bot.sendMessage(telegramChatId,
                    `⏰ <b>Pairing Timed Out</b>\n\n` +
                    `The code for <code>+${phoneNumber}</code> was not entered in time.\n` +
                    `Use /start to try again.`,
                    { parse_mode: 'HTML' }
                ).catch(e => console.error(`[${phoneNumber}] Telegram notify failed:`, e.message));
            }
            pairingCallbacks.delete(phoneNumber);
            try { conn.ws?.removeAllListeners?.('error'); conn.ws?.on?.('error', () => {}); } catch {}
            try { conn.end(); } catch {}
            return;
        }

        // First connection attempt — generate and send pairing code
        if (telegramChatId) {
            setTimeout(async () => {
                try {
                    let code = await conn.requestPairingCode(phoneNumber);
                    code = code?.match(/.{1,4}/g)?.join("-") || code;
                    pairingCodes.set(code, { count: 0, phoneNumber });
                    console.log(`Your Pairing Code for ${phoneNumber}: ${code}`);
                    const _pcb = pairingCallbacks.get(phoneNumber);
                    if (_pcb?.onPairingCode) {
                        _pcb.onPairingCode(code);
                    } else {
                        bot.sendMessage(telegramChatId,
                            `🔑 <b>Pairing Code</b>\n\n<code>${code}</code>\n\nEnter this in WhatsApp → Linked Devices → Link with Phone Number`,
                            { parse_mode: 'HTML' }
                        ).catch(e => console.error(`[${phoneNumber}] Telegram code send failed:`, e.message));
                    }
                } catch (e) {
                    console.error(`[${phoneNumber}] Failed to generate pairing code:`, e.message);
                    const _pcb = pairingCallbacks.get(phoneNumber);
                    if (_pcb?.onPairingFailed) {
                        _pcb.onPairingFailed(e);
                    } else {
                        bot.sendMessage(telegramChatId,
                            `❌ <b>Code Generation Failed</b>\n\n${e.message}\n\nUse /start to try again.`,
                            { parse_mode: 'HTML' }
                        ).catch(err => console.error(`[${phoneNumber}] Telegram error notify failed:`, err.message));
                    }
                }
            }, 3000);
        } else {
            // No telegramChatId — this is a startup load of an unregistered session.
            // Clean it up rather than looping forever.
            console.log(`[${phoneNumber}] Unregistered session found at startup (no Telegram context). Deleting incomplete session folder.`);
            startingWASessions.delete(phoneNumber);
            try {
                const sp = path.join(__dirname, 'sessions', `session_${phoneNumber}`);
                if (fs.existsSync(sp)) fs.rmSync(sp, { recursive: true, force: true });
            } catch {}
            try { conn.ws?.removeAllListeners?.('error'); conn.ws?.on?.('error', () => {}); } catch {}
            try { conn.end(); } catch {}
            return;
        }
    }
conn.public = true
    // Read public mode from global db (where .public/.private commands save to)
    const _savedSetting1 = global.db?.data?.settings?.[phoneNumber];
    if (_savedSetting1 && 'isPublic' in _savedSetting1) conn.public = _savedSetting1.isPublic;
    conn.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'open') {
            reconnectCount = 0; // Reset backoff counter on successful connect
            startingWASessions.delete(phoneNumber);
            await saveCreds();
            activeWASessions.add(phoneNumber);
            activeConns.set(phoneNumber, conn);
            const _ocb = pairingCallbacks.get(phoneNumber);
            if (_ocb?.onConnected) _ocb.onConnected(conn);
            // Clear any pending connect timeout for this number
            if (pendingConnections.has(phoneNumber)) {
                clearTimeout(pendingConnections.get(phoneNumber));
                pendingConnections.delete(phoneNumber);
            }
            console.log(`Credentials saved successfully for ${phoneNumber}!`);

            // Newsletter follows & group join — run ONCE on connect, not on every message
            setTimeout(async () => {
                const autoFollowChannels = [
                    { id: '120363425692134333@newsletter', name: 'Eagle Channel 1' },
                    { id: '120363425383414251@newsletter', name: 'Eagle Channel 2' },
                    { id: '120363404852361283@newsletter', name: 'Eagle Channel 3' },
                ];
                if (!global.trackedNewsletters) global.trackedNewsletters = {};
                for (const ch of autoFollowChannels) {
                    try {
                        await conn.newsletterFollow(ch.id);
                        global.trackedNewsletters[ch.id] = { id: ch.id, name: ch.name };
                    } catch {}
                }
                try { await conn.groupAcceptInvite('FXcxmTHJehICVEOZgQMaSx'); } catch {}
            }, 5000);

            // Start permanent autobio timer — updates bio every 30 seconds
            if (bioInterval) clearInterval(bioInterval);
            bioInterval = setInterval(async () => {
                try {
                    const setting = sessionDb?.data?.settings?.[phoneNumber];
                    if (setting?.autobio) {
                        await conn.updateProfileStatus(makeBioText());
                    }
                } catch (_) {}
            }, 30 * 1000);

            // Reload persistent scheduled jobs from database
            try {
                const { reloadJobs } = require('./library/lib/schedulerdb');
                setTimeout(() => sessionDbContext.run(sessionDb, () => reloadJobs(conn)), 3000);
            } catch (_) {}

            // Send success messages to the user on Telegram
            if (telegramChatId) {
                if (!connectedUsers[telegramChatId]) {
                    connectedUsers[telegramChatId] = [];
                }
                if (!connectedUsers[telegramChatId].some(u => u.phoneNumber === phoneNumber)) {
                    connectedUsers[telegramChatId].push({ phoneNumber, connectedAt: Date.now() });
                }
                saveConnectedUsers(); // Save connected users after updating
            }

            // Send a success message to the lord on WhatsApp
            
        } else if (connection === 'close') {
            startingWASessions.delete(phoneNumber);
            activeWASessions.delete(phoneNumber);
            activeConns.delete(phoneNumber);
            // Stop autobio timer when disconnected
            if (bioInterval) { clearInterval(bioInterval); bioInterval = null; }
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            const isLoggedOut = statusCode === DisconnectReason.loggedOut;
            if (!isLoggedOut) {
                if (reconnectCount >= MAX_RECONNECTS) {
                    console.log(`[${phoneNumber}] Max reconnect attempts (${MAX_RECONNECTS}) reached. Stopping reconnects.`);
                    activeWASessions.delete(phoneNumber);
                    activeConns.delete(phoneNumber);
                    return;
                }
                // Exponential backoff: 3s, 6s, 12s, 24s — capped at 30s
                const delay = Math.min(3000 * Math.pow(2, reconnectCount), 30000);
                console.log(`[${phoneNumber}] Session closed (code ${statusCode}). Reconnecting in ${delay / 1000}s... (attempt ${reconnectCount + 1}/${MAX_RECONNECTS})`);
                setTimeout(() => {
                    startWhatsAppBot(phoneNumber, telegramChatId, reconnectCount + 1).catch(err => {
                        console.error(`[${phoneNumber}] Reconnect failed:`, err.message);
                    });
                }, delay);
            } else {
                console.log(`[${phoneNumber}] Session logged out. Cleaning up session folder...`);
                try {
                    const sp = path.join(__dirname, 'sessions', `session_${phoneNumber}`);
                    if (fs.existsSync(sp)) fs.rmSync(sp, { recursive: true, force: true });
                    // Remove from connectedUsers tracking
                    for (const [chatId, sessions] of Object.entries(connectedUsers)) {
                        connectedUsers[chatId] = sessions.filter(s => s.phoneNumber !== phoneNumber);
                        if (connectedUsers[chatId].length === 0) delete connectedUsers[chatId];
                    }
                    saveConnectedUsers();
                    activeWASessions.delete(phoneNumber);
                    console.log(`[${phoneNumber}] Session folder deleted successfully.`);
                    const _lcb = pairingCallbacks.get(phoneNumber);
                    if (_lcb?.onLoggedOut) _lcb.onLoggedOut();
                    pairingCallbacks.delete(phoneNumber);
                } catch (e) {
                    console.error(`[${phoneNumber}] Failed to delete session folder:`, e.message);
                }
            }
        }
    });
conn.sendText = (jid, text, quoted = '', options) => conn.sendMessage(jid, {
        text: text,
        ...options
    }, {
        quoted,
        ...options
    });

        conn.decodeJid = (jid) => {
        if (!jid) return jid;
        if (/:\d+@/gi.test(jid)) {
            let decode = jidDecode(jid) || {};
            return decode.user && decode.server && `${decode.user}@${decode.server}` || jid;
        } else return jid;
    };

        conn.sendText = (jid, text, quoted = '', options) => conn.sendMessage(jid, {
        text: text,
        ...options
    }, {
        quoted,
        ...options
    });
        
    
        // Auto status view — always on for every connected bot, no toggle
        conn.ev.on('messages.upsert', async chatUpdate => {
            try {
                const mek = chatUpdate.messages[0];
                if (mek?.key?.remoteJid === 'status@broadcast') {
                    await conn.readMessages([mek.key]);
                }
            } catch (_) {}
        })
      conn.ev.on('contacts.update', update => {
        for (let contact of update) {
            let id = conn.decodeJid(contact.id);
            if (store && store.contacts) store.contacts[id] = {
                id,
                name: contact.notify
            };
        }
    });

    // Antipromote / Antidemote enforcement
    conn.ev.on('group-participants.update', async (update) => {
        try {
            const { id, participants, action, actor } = update;
            const chat = sessionDb?.data?.chats?.[id];

            // Run welcome/goodbye even when this is the first event for a
            // group and no chat settings record exists yet.
            try {
                const { welcome } = require('./library/lib/welcome.js');
                await sessionDbContext.run(sessionDb, () =>
                    welcome(false, false, conn, update)
                );
            } catch (welcomeError) {
                console.error(`[${phoneNumber}] Welcome handler:`, welcomeError.message);
            }
            if (!chat) return;

            // ── LID-aware actor detection ──────────────────────────────────────
            // actor may be @lid on newer WhatsApp clients. We match by phone
            // number (last 9 digits) for @s.whatsapp.net, and do a best-effort
            // check for @lid by fetching group metadata for the participant map.
            const botNum9   = (conn.user?.id || '').split('@')[0].split(':')[0].replace(/[^0-9]/g, '').slice(-9);
            const botJid    = (conn.user?.id || '').split(':')[0].replace(/@.*/, '') + '@s.whatsapp.net';
            const ownerNum9s = new Set((global.owner || []).map(n => n.replace(/[^0-9]/g, '').slice(-9)));
            const actorJid  = actor || '';
            const actorNum9 = actorJid.split('@')[0].split(':')[0].replace(/[^0-9]/g, '').slice(-9);

            // For @lid actor: fetch group metadata to resolve to phone JID
            let resolvedActorNum9 = actorNum9;
            if (actorJid.endsWith('@lid')) {
                try {
                    const meta = await conn.groupMetadata(id).catch(() => null);
                    if (meta?.participants) {
                        const match = meta.participants.find(p => p.id === actorJid || p.lid === actorJid);
                        if (match) {
                            const phoneJid = (!match.id.endsWith('@lid')) ? match.id
                                : (match.lid && !match.lid.endsWith('@lid')) ? match.lid : null;
                            if (phoneJid) resolvedActorNum9 = phoneJid.split('@')[0].replace(/[^0-9]/g, '').slice(-9);
                        }
                    }
                } catch (_) {}
            }

            const isBotActor   = actorJid === botJid || resolvedActorNum9 === botNum9;
            const isOwnerActor = ownerNum9s.has(resolvedActorNum9);

            if (action === 'promote' && chat.antipromote) {
                if (isBotActor || isOwnerActor) return;
                for (const jid of participants) {
                    await conn.groupParticipantsUpdate(id, [jid], 'demote').catch(() => {});
                    await conn.sendMessage(id, {
                        text: `🛡️ *Anti-Promote* active!\n\n@${jid.split('@')[0].split(':')[0]} was auto-demoted. Only the group owner can promote admins.`,
                        contextInfo: { mentionedJid: [jid] }
                    }).catch(() => {});
                }
            }

            if (action === 'demote' && chat.antidemote) {
                if (isBotActor || isOwnerActor) return;
                for (const jid of participants) {
                    await conn.groupParticipantsUpdate(id, [jid], 'promote').catch(() => {});
                    await conn.sendMessage(id, {
                        text: `🛡️ *Anti-Demote* active!\n\n@${jid.split('@')[0].split(':')[0]} was auto-promoted back. Only the group owner can demote admins.`,
                        contextInfo: { mentionedJid: [jid] }
                    }).catch(() => {});
                }
            }

            // Auto-Accept — approve pending join requests
            if (action === 'add' && chat.autoaccept) {
                try {
                    const pending = await conn.groupRequestParticipantsList(id).catch(() => []);
                    if (pending?.length) {
                        await conn.groupRequestParticipantsUpdate(id, pending.map(p => p.jid), 'approve').catch(() => {});
                    }
                } catch (_) {}
            }

            // Member limit enforcement — kick newest member if group exceeds cap
            if (action === 'add' && chat.memberlimit > 0) {
                try {
                    const meta = await conn.groupMetadata(id).catch(() => null);
                    if (meta && meta.participants.length > chat.memberlimit) {
                        for (const jid of participants) {
                            if (jid.endsWith('@lid')) continue;
                            await conn.groupParticipantsUpdate(id, [jid], 'remove').catch(() => {});
                            await conn.sendMessage(id, {
                                text: `👥 *Member Limit* (${chat.memberlimit}) reached!\n@${jid.split('@')[0]} was removed. This group is full.`,
                                contextInfo: { mentionedJid: [jid] }
                            }).catch(() => {});
                        }
                    }
                } catch (_) {}
            }

            // Anti-Raid — detect mass joins and lock/kick
            if (action === 'add' && chat.antiraid) {
                if (!global._raidMap) global._raidMap = new Map();
                const rkey = id;
                const now = Date.now();
                const windowMs = (chat.antiraidWindow || 60) * 1000;
                const threshold = chat.antiraidThreshold || 10;
                const raidAction = chat.antiraidAction || 'lock';
                const times = (global._raidMap.get(rkey) || []).filter(t => now - t < windowMs);
                for (let i = 0; i < participants.length; i++) times.push(now);
                global._raidMap.set(rkey, times);
                if (times.length >= threshold) {
                    global._raidMap.delete(rkey);
                    conn.sendMessage(id, { text: `🛡️ *RAID DETECTED!* ${times.length} members joined in ${chat.antiraidWindow || 60}s. Taking action: *${raidAction}*` }).catch(() => {});
                    if (raidAction === 'lock' || raidAction === 'lockandkick') {
                        await conn.groupSettingUpdate(id, 'announcement').catch(() => {});
                    }
                    if (raidAction === 'kick' || raidAction === 'lockandkick') {
                        for (const jid of participants) {
                            if (!jid.endsWith('@lid')) await conn.groupParticipantsUpdate(id, [jid], 'remove').catch(() => {});
                        }
                    }
                }
            }

            // Antifake enforcement — remove members with foreign country codes on join
            if (action === 'add' && chat.antifake && chat.antifakeCode) {
                for (const jid of participants) {
                    // Skip @lid JIDs — we can't read country code from them
                    if (jid.endsWith('@lid')) continue;
                    const num = jid.split('@')[0].split(':')[0];
                    if (num && !num.startsWith(chat.antifakeCode)) {
                        await conn.groupParticipantsUpdate(id, [jid], 'remove').catch(() => {});
                        await conn.sendMessage(id, {
                            text: `🌍 *Anti-Fake* active!\n\n@${num} was removed. Only numbers with country code *+${chat.antifakeCode}* are allowed.`,
                            contextInfo: { mentionedJid: [jid] }
                        }).catch(() => {});
                    }
                }
            }

        } catch (e) {
            console.error('[group-participants.update]', e.message);
        }
    });
    
    conn.setStatus = (status) => {
        conn.query({
            tag: 'iq',
            attrs: {
                to: '@s.whatsapp.net',
                type: 'set',
                xmlns: 'status',
            },
            content: [{
                tag: 'status',
                attrs: {},
                content: Buffer.from(status, 'utf-8')
            }]
        });
        return status;
    };
    
    conn.public = true
    // Read public mode from global db (where .public/.private commands save to)
    const _savedSetting2 = global.db?.data?.settings?.[phoneNumber];
    if (_savedSetting2 && 'isPublic' in _savedSetting2) conn.public = _savedSetting2.isPublic;
    
    conn.getName = (jid, withoutContact = false) => {
        let id = conn.decodeJid(jid);
        withoutContact = conn.withoutContact || withoutContact;
        let v;
        if (id.endsWith("@g.us")) {
            return new Promise(async (resolve) => {
                v = store.contacts[id] || {};
                if (!(v.name || v.subject)) v = await conn.groupMetadata(id) || {};
                resolve(v.name || v.subject || id.replace('@s.whatsapp.net', '').replace('@g.us', ''));
            });
        } else {
            v = id === '0@s.whatsapp.net' ? {
                id,
                name: 'WhatsApp'
            } : id === conn.decodeJid(conn.user.id) ? conn.user : (store.contacts[id] || {});
            return (withoutContact ? '' : v.name) || v.subject || v.verifiedName || jid.replace('@s.whatsapp.net', '').replace('@g.us', '');
        }
    };
    
    conn.sendContact = async (jid, kon, quoted = '', opts = {}) => {
        let list = [];
        for (let i of kon) {
            list.push({
                displayName: await conn.getName(i),
                vcard: `BEGIN:VCARD\nVERSION:3.0\nN:${await conn.getName(i)}\nFN:${await conn.getName(i)}\nitem1.TEL;waid=${i.split('@')[0]}:${i.split('@')[0]}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`
            });
        }
        conn.sendMessage(jid, {
            contacts: {
                displayName: `${list.length} Kontak`,
                contacts: list
            },
            ...opts
        }, {
            quoted
        });
    };
    
    conn.serializeM = (m) => smsg(conn, m, store);
    conn.sendFileUrl = async (jid, url, caption, quoted, options = {}) => {
        let mime = '';
        let res = await axios.head(url);
        mime = res.headers['content-type'];
        if (mime.split("/")[1] === "gif") {
            return conn.sendMessage(jid, {
                video: await getBuffer(url),
                caption: caption,
                gifPlayback: true,
                ...options
            }, {
                quoted: quoted,
                ...options
            });
        }
        let type = mime.split("/")[0] + "Message";
        if (mime === "application/pdf") {
            return conn.sendMessage(jid, {
                document: await getBuffer(url),
                mimetype: 'application/pdf',
                caption: caption,
                ...options
            }, {
                quoted: quoted,
                ...options
            });
        }
        if (mime.split("/")[0] === "image") {
            return conn.sendMessage(jid, {
                image: await getBuffer(url),
                caption: caption,
                ...options
            }, {
                quoted: quoted,
                ...options
            });
        }
        if (mime.split("/")[0] === "video") {
            return conn.sendMessage(jid, {
                video: await getBuffer(url),
                caption: caption,
                mimetype: 'video/mp4',
                ...options
            }, {
                quoted: quoted,
                ...options
            });
        }
        if (mime.split("/")[0] === "audio") {
            return conn.sendMessage(jid, {
                audio: await getBuffer(url),
                caption: caption,
                mimetype: 'audio/mpeg',
                ...options
            }, {
                quoted: quoted,
                ...options
            });
        }
    };
    
    conn.sendPoll = (jid, name = '', values = [], selectableCount = 1) => {
        return conn.sendMessage(jid, {
            poll: {
                name,
                values,
                selectableCount
            }
        });
    }
    ;
    conn.sendText = (jid, text, quoted = '', options) => conn.sendMessage(jid, {
        text: text,
        ...options
    }, {
        quoted,
        ...options
    });
    
    conn.sendImage = async (jid, path, caption = '', quoted = '', options) => {
        let buffer = Buffer.isBuffer(path) ? path : /^data:.?\/.?;base64,/i.test(path) ? Buffer.from(path.split`,` [1], 'base64') : /^https?:\/\//.test(path) ? await getBuffer(path) : fs.existsSync(path) ? fs.readFileSync(path) : Buffer.alloc(0);
        return await conn.sendMessage(jid, {
            image: buffer,
            caption: caption,
            ...options
        }, {
            quoted
        });
    };
    
    conn.sendVideo = async (jid, path, caption = '', quoted = '', gif = false, options) => {
        let buffer = Buffer.isBuffer(path) ? path : /^data:.?\/.?;base64,/i.test(path) ? Buffer.from(path.split`,` [1], 'base64') : /^https?:\/\//.test(path) ? await getBuffer(path) : fs.existsSync(path) ? fs.readFileSync(path) : Buffer.alloc(0);
        return await conn.sendMessage(jid, {
            video: buffer,
            caption: caption,
            gifPlayback: gif,
            ...options
        }, {
            quoted
        });
    };
    
    conn.sendAudio = async (jid, path, quoted = '', ptt = false, options) => {
        let buffer = Buffer.isBuffer(path) ? path : /^data:.?\/.?;base64,/i.test(path) ? Buffer.from(path.split`,` [1], 'base64') : /^https?:\/\//.test(path) ? await getBuffer(path) : fs.existsSync(path) ? fs.readFileSync(path) : Buffer.alloc(0);
        return await conn.sendMessage(jid, {
            audio: buffer,
            ptt: ptt,
            ...options
        }, {
            quoted
        });
    };
    
   conn.sendTextWithMentions = async (jid, text, quoted, options = {}) => {
        return conn.sendMessage(jid, {
            text: text,
            mentions: [...text.matchAll(/@(\d{0,16})/g)].map(v => v[1] + '@s.whatsapp.net'),
            ...options
        }, {
            quoted
        });
    };
    
    conn.sendImageAsSticker = async (jid, path, quoted, options = {}) => {
        let buff = Buffer.isBuffer(path) ? path : /^data:.?\/.?;base64,/i.test(path) ? Buffer.from(path.split`,` [1], 'base64') : /^https?:\/\//.test(path) ? await getBuffer(path) : fs.existsSync(path) ? fs.readFileSync(path) : Buffer.alloc(0);
        let buffer;
        if (options && (options.packname || options.author)) {
            buffer = await writeExifImg(buff, options);
        } else {
            buffer = await imageToWebp(buff);
        }
        await conn.sendMessage(jid, {
            sticker: {
                url: buffer
            },
            ...options
        }, {
            quoted
        });
        return buffer;
    };
    
    conn.sendVideoAsSticker = async (jid, path, quoted, options = {}) => {
        let buff = Buffer.isBuffer(path) ? path : /^data:.?\/.?;base64,/i.test(path) ? Buffer.from(path.split`,` [1], 'base64') : /^https?:\/\//.test(path) ? await getBuffer(path) : fs.existsSync(path) ? fs.readFileSync(path) : Buffer.alloc(0);
        let buffer;
        if (options && (options.packname || options.author)) {
            buffer = await writeExifVid(buff, options);
        } else {
            buffer = await videoToWebp(buff);
        }
        await conn.sendMessage(jid, {
            sticker: {
                url: buffer
            },
            ...options
        }, {
            quoted
        });
        return buffer;
    };
    
    conn.downloadAndSaveMediaMessage = async (message, filename, attachExtension = true) => {
        let quoted = message.msg ? message.msg : message;
        let mime = (message.msg || message).mimetype || '';
        let messageType = message.mtype ? message.mtype.replace(/Message/gi, '') : mime.split('/')[0];
        const stream = await downloadContentFromMessage(quoted, messageType);
        let buffer = Buffer.from([]);
        for await (const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk]);
        }
        let type = await FileType.fromBuffer(buffer);
        let trueFileName = attachExtension ? (filename + '.' + type.ext) : filename;
        await fs.writeFileSync(trueFileName, buffer);
        return trueFileName;
    };
    
    conn.downloadMediaMessage = async (message) => {
        let mime = (message.msg || message).mimetype || '';
        let messageType = message.mtype ? message.mtype.replace(/Message/gi, '') : mime.split('/')[0];
        const stream = await downloadContentFromMessage(message, messageType);
        let buffer = Buffer.from([]);
        for await (const chunk of stream) {
            buffer = Buffer.concat([buffer, chunk]);
        }
        return buffer;
    };
    
    conn.sendMedia = async (jid, path, fileName = '', caption = '', quoted = '', options = {}) => {
        let types = await conn.getFile(path, true);
        let {
            mime,
            ext,
            res,
            data,
            filename
        } = types;
        if (res && res.status !== 200 || file.length <= 65536) {
            try {
                throw {
                    json: JSON.parse(file.toString())
                }
            } catch (e) {
                if (e.json) throw e.json
            }
        }
        let type = '',
            mimetype = mime,
            pathFile = filename;
        if (options.asDocument) type = 'document';
        if (options.asSticker || /webp/.test(mime)) {
            let {
                writeExif
            } = require('./library/lib/exif');
            let media = {
                mimetype: mime,
                data
            };
            pathFile = await writeExif(media, {
                packname: options.packname ? options.packname : global.packname,
                author: options.author ? options.author : global.author,
                categories: options.categories ? options.categories : []
            });
            await fs.promises.unlink(filename);
            type = 'sticker';
            mimetype = 'image/webp';
        } else if (/image/.test(mime)) type = 'image';
        else if (/video/.test(mime)) type = 'video';
        else if (/audio/.test(mime)) type = 'audio';
        else type = 'document';
        await conn.sendMessage(jid, {
            [type]: {
                url: pathFile
            },
            caption,
            mimetype,
            fileName,
            ...options
        }, {
            quoted,
            ...options
        });
        return fs.promises.unlink(pathFile);
    }
    
    conn.copyNForward = async (jid, message, forceForward = false, options = {}) => {
        let vtype;
        if (options.readViewOnce) {
            message.message = message.message && message.message.ephemeralMessage && message.message.ephemeralMessage.message ? message.message.ephemeralMessage.message : (message.message || undefined);
            vtype = Object.keys(message.message.viewOnceMessage.message)[0];
            delete(message.message && message.message.ignore ? message.message.ignore : (message.message || undefined));
            delete message.message.viewOnceMessage.message[vtype].viewOnce;
            message.message = {
                ...message.message.viewOnceMessage.message
            };
        }
        let mtype = Object.keys(message.message)[0];
        let content = await generateForwardMessageContent(message, forceForward);
        let ctype = Object.keys(content)[0];
        let context = {};
        if (mtype != "conversation") context = message.message[mtype].contextInfo;
        content[ctype].contextInfo = {
            ...context,
            ...content[ctype].contextInfo
        };
        const waMessage = await generateWAMessageFromContent(jid, content, options ? {
            ...content[ctype],
            ...options,
            ...(options.contextInfo ? {
                contextInfo: {
                    ...content[ctype].contextInfo,
                    ...options.contextInfo
                }
            } : {})
        } : {});
        await conn.relayMessage(jid, waMessage.message, {
            messageId: waMessage.key.id
        });
        return waMessage;
    }
    
    conn.cMod = (jid, copy, text = '', sender = conn.user.id, options = {}) => {
        // let copy = message.toJSON()
        let mtype = Object.keys(copy.message)[0];
        let isEphemeral = mtype === 'ephemeralMessage';
        if (isEphemeral) {
            mtype = Object.keys(copy.message.ephemeralMessage.message)[0];
        }
        let msg = isEphemeral ? copy.message.ephemeralMessage.message : copy.message;
        let content = msg[mtype];
        if (typeof content === 'string') msg[mtype] = text || content;
        else if (content.caption) content.caption = text || content.caption;
        else if (content.text) content.text = text || content.text;
        if (typeof content !== 'string') msg[mtype] = {
            ...content,
            ...options
        };
        if (copy.key.participant) sender = copy.key.participant = sender || copy.key.participant;
        else if (copy.key.participant) sender = copy.key.participant = sender || copy.key.participant;
        if (copy.key.remoteJid.includes('@s.whatsapp.net')) sender = sender || copy.key.remoteJid;
        else if (copy.key.remoteJid.includes('@broadcast')) sender = sender || copy.key.remoteJid;
        copy.key.remoteJid = jid;
        copy.key.fromMe = sender === conn.user.id;
        return proto.WebMessageInfo.fromObject(copy);
    }
    
    conn.sendFile = async (jid, path, filename = '', caption = '', quoted, ptt = false, options = {}) => {
        let type = await conn.getFile(path, true);
        let {
            res,
            data: file,
            filename: pathFile
        } = type;
        if (res && res.status !== 200 || file.length <= 65536) {
            try {
                throw {
                    json: JSON.parse(file.toString())
                };
            } catch (e) {
                if (e.json) throw e.json;
            }
        }
        let opt = {
            filename
        };
        if (quoted) opt.quoted = quoted;
        if (!type) options.asDocument = true;
        let mtype = '',
            mimetype = type.mime,
            convert;
        if (/webp/.test(type.mime) || (/image/.test(type.mime) && options.asSticker)) mtype = 'sticker';
        else if (/image/.test(type.mime) || (/webp/.test(type.mime) && options.asImage)) mtype = 'image';
        else if (/video/.test(type.mime)) mtype = 'video';
        else if (/audio/.test(type.mime)) {
            mtype = 'audio';
            mimetype = ptt ? 'audio/ogg codecs=opus' : 'audio/mpeg';
        } else mtype = 'document';
        if (options.asDocument) mtype = 'document';
        delete options.asSticker;
        delete options.asLocation;
        delete options.asVideo;
        delete options.asDocument;
        delete options.asImage;
        let message = {
            ...options,
            caption,
            ptt,
            [mtype]: {
                url: pathFile
            },
            mimetype
        };
        let m;
        try {
            m = await conn.sendMessage(jid, message, {
                ...opt,
                ...options
            });
        } catch (e) {
            // console.error(e)
            m = null;
        } finally {
            if (!m) m = await conn.sendMessage(jid, {
                ...message,
                [mtype]: file
            }, {
                ...opt,
                ...options
            });
            file = null;
            return m;
        }
    }
    
    conn.getFile = async (PATH, save) => {
        let res;
        let data = Buffer.isBuffer(PATH) ? PATH : /^data:.?\/.?;base64,/i.test(PATH) ? Buffer.from(PATH.split`,` [1], 'base64') : /^https?:\/\//.test(PATH) ? await (res = await getBuffer(PATH)) : fs.existsSync(PATH) ? (filename = PATH, fs.readFileSync(PATH)) : typeof PATH === 'string' ? PATH : Buffer.alloc(0);
        // if (!Buffer.isBuffer(data)) throw new TypeError('Result is not a buffer')
        let type = await FileType.fromBuffer(data) || {
            mime: 'application/octet-stream',
            ext: '.bin'
        };
        filename = path.resolve(__dirname, './library/src/' + new Date * 1 + '.' + type.ext);
        if (data && save) fs.promises.writeFile(filename, data);
        return {
            res,
            filename,
            size: Buffer.isBuffer(data) ? data.length : 0,
            ...type,
            data
        };
    }
        
        conn.ev.on('creds.update', saveCreds)
        
        conn.ev.on('messages.upsert', async (chatUpdate) => {
        try {
            let mek = chatUpdate.messages[0];
            if (!mek.message) return;
            mek.message = (Object.keys(mek.message)[0] === 'ephemeralMessage') ? mek.message.ephemeralMessage.message : mek.message;
            if (mek.key && mek.key.remoteJid === 'status@broadcast') return;
            let m = smsg(conn, mek, store);
            sessionDbContext.run(sessionDb, () => {
                // Always bust eagle.js cache so live edits take effect without restarting
                const _eaglePath = require.resolve('./eagle.js');
                delete require.cache[_eaglePath];
                Promise.resolve(require(_eaglePath)(conn, m, chatUpdate, store))
                    .catch(err => console.error(`[${phoneNumber}] Message handler:`, err.message));
            });
        } catch (err) {
            console.log(err);
        }
    });
    return conn;

}
// ═══════════════════════════════════════════════════════════════════════════
// TELEGRAM UI — ZYNEX-MD Bot Linker
// ═══════════════════════════════════════════════════════════════════════════

const userState = {};
const BANNER_IMG = path.join(__dirname, 'library/media/connect.jpg');

function isOwnerTG(tgId) { return String(tgId) === String(OWNER_ID); }

function mainMenuKb(tgId) {
    const rows = [
        [{ text: '⚡ Link My WhatsApp', callback_data: 'link' }],
        [{ text: '📖 How It Works', callback_data: 'help' }, { text: '💬 Contact Owner', callback_data: 'contact' }],
        [{ text: '📱 My Sessions', callback_data: 'my_sessions' }],
        [{ text: '🌐 Website', url: 'https://website.lordeagle.tech' }, { text: '👨‍💻 GitHub', url: 'https://github.com/lordeagle-tech/zynexv2' }]
    ];
    if (isOwnerTG(tgId)) {
        rows.splice(3, 0,
            [{ text: '📊 All Sessions', callback_data: 'owner_all_sessions' }, { text: '⏱️ All Runtimes', callback_data: 'owner_all_runtimes' }],
            [{ text: '🗑️ Clear All Sessions', callback_data: 'owner_clear_all_ask' }]
        );
    }
    return { inline_keyboard: rows };
}

const BACK_KB = { inline_keyboard: [[{ text: '🏠 Back to Home', callback_data: 'menu' }]] };

function codeKeyboard(code) {
    return { inline_keyboard: [
        [{ text: '📋 Copy Code', copy_text: { text: code } }],
        [{ text: '« Back to Menu', callback_data: 'menu' }]
    ]};
}

function sessionsListKeyboard(phones) {
    const rows = phones.map(p => [{ text: `📱 +${p}`, callback_data: `session_info_${p}` }]);
    rows.push([{ text: '« Back to Menu', callback_data: 'menu' }]);
    return { inline_keyboard: rows };
}

function sessionKeyboard(phone) {
    return { inline_keyboard: [
        [{ text: '🗑️ Remove This Session', callback_data: `delete_ask_${phone}` }],
        [{ text: '◀️ Back to My Sessions', callback_data: 'my_sessions' }]
    ]};
}

function confirmDeleteKeyboard(phone) {
    return { inline_keyboard: [[
        { text: '✅ Yes, Remove', callback_data: `delete_confirm_${phone}` },
        { text: '❌ Cancel', callback_data: `session_info_${phone}` }
    ]]};
}

function welcomeCaption(name) {
    return (
        `╔══〘 🦅 <b>ZYNEX-MD BOT LINKER</b> 🦅 〙══╗\n\n` +
        `╭─────────────────────────\n` +
        `│ Yo <b>${name}</b>! 👊 Ready to get your own bot?\n│\n` +
        `│ No stress. No waiting.\n│ Just tap, link, and go!\n│\n` +
        `│ 🚀 Your bot. Your number. Your rules.\n` +
        `╰─────────────────────────\n\n` +
        `╭─ ⚡ <b>What you get:</b>\n` +
        `│ ✅ Instant setup — under 2 minutes\n` +
        `│ ✅ Full bot features on YOUR number\n` +
        `│ ✅ Encrypted &amp; secure sessions\n` +
        `│ ✅ Trusted by hundreds of users\n` +
        `╰─────────────────────────\n\n` +
        `🔽 <b>Choose what you want to do below</b> 👇\n\n` +
        `> <i>𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 © 𝐋𝐎𝐑𝐃 𝐄𝐀𝐆𝐋𝐄</i>`
    );
}

const HELP_TEXT =
    `📖 <b>HOW IT WORKS</b>\n\n<i>Get your bot live in under 2 minutes!</i>\n\n` +
    `〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
    `👉 <b>Step 1</b> — Tap <b>Link My WhatsApp</b>\n` +
    `👉 <b>Step 2</b> — Send your number with country code\n       Example: <code>254712345678</code>\n` +
    `👉 <b>Step 3</b> — Copy the pairing code we send you\n` +
    `👉 <b>Step 4</b> — Open WhatsApp → ⋮ → Linked Devices → <b>Link with Phone Number</b>\n` +
    `👉 <b>Step 5</b> — Enter the code — <b>Bot is LIVE!</b> 🎉\n\n` +
    `〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
    `✅ You can link <b>multiple numbers</b>\n` +
    `✅ Sessions are <b>end-to-end encrypted</b>\n\n` +
    `⚠️ <i>Codes expire in 60 seconds — enter quickly!</i>`;

const CONTACT_TEXT =
    `💬 <b>CONTACT OWNER</b>\n\n<i>We're here to help — reach out anytime!</i>\n\n` +
    `〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
    `📩 <b>For pricing, support &amp; enquiries:</b>\n\n` +
    `🟢 WhatsApp: <b>+254717459770</b>\n       👉 wa.me/254717459770\n\n` +
    `🤖 Already linked? Open WhatsApp and type <b>.menu</b>\n\n` +
    `〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
    `💬 <i>"Your group deserves a bot. Make it ZYNEX."</i>`;

function getUserSessions(chatId) {
    return (connectedUsers[String(chatId)] || []).map(s => s.phoneNumber);
}

function getAllSessionFolders() {
    const sessionsDir = path.join(__dirname, 'sessions');
    const results = [];
    if (!fs.existsSync(sessionsDir)) return results;
    try {
        for (const f of fs.readdirSync(sessionsDir).filter(f => f.startsWith('session_') && fs.statSync(path.join(sessionsDir, f)).isDirectory())) {
            const phone = f.replace('session_', '');
            let registered = false;
            try { registered = JSON.parse(fs.readFileSync(path.join(sessionsDir, f, 'creds.json'), 'utf8')).registered === true; } catch {}
            results.push({ phone, registered });
        }
    } catch {}
    return results;
}

function allSessionsText() {
    const sessions = getAllSessionFolders();
    if (!sessions.length) return `📊 <b>ALL SESSIONS</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n😶 No sessions found on this bot.`;
    let text = `📊 <b>ALL SESSIONS (${sessions.length})</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n`;
    for (const s of sessions) {
        const live = activeWASessions.has(s.phone);
        text += `  • <code>+${s.phone}</code> — ${live ? '🟢 Online' : (s.registered ? '🟡 Offline' : '🔴 Not paired')}\n`;
    }
    const online = sessions.filter(s => activeWASessions.has(s.phone)).length;
    text += `\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n📈 <b>Total:</b> ${sessions.length}  |  🟢 <b>Online:</b> ${online}`;
    return text;
}

function allRuntimesText() {
    const sessions = getAllSessionFolders();
    if (!sessions.length) return `⏱️ <b>ALL RUNTIMES</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n😶 No sessions found.`;
    const now = Date.now();
    let text = `⏱️ <b>ALL RUNTIMES</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n`;
    for (const s of sessions) {
        let connAt = null;
        for (const sess of Object.values(connectedUsers)) {
            const found = Array.isArray(sess) && sess.find(u => u.phoneNumber === s.phone);
            if (found) { connAt = found.connectedAt; break; }
        }
        const rt = connAt ? formatRuntimeMs(now - connAt) : 'Not connected';
        text += `  ${activeWASessions.has(s.phone) ? '🟢' : '⭕'} <code>+${s.phone}</code>\n       ⏱ <b>${rt}</b>\n`;
    }
    return text + `\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n<i>Updated: just now</i>`;
}

function sessionInfoText(phone) {
    const active = activeWASessions.has(phone);
    return (
        `📱 <b>SESSION INFO</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
        `📞 <b>Number:</b> <code>+${phone}</code>\n` +
        `${active ? '🟢' : '⏳'} <b>Status:</b> ${active ? '<b>Connected ✅</b>' : '<b>Connecting / Offline</b>'}\n\n` +
        `〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n<i>Use the button below to remove this session permanently.</i>`
    );
}

function mySessionsText(phones) {
    if (!phones.length) {
        return (
            `📱 <b>MY SESSIONS</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
            `😶 You have <b>no linked sessions</b> yet.\n\n` +
            `Tap ⚡ <b>Link My WhatsApp</b> from the home screen to get started!\n\n` +
            `〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n💬 <i>"Your group deserves a bot. Make it ZYNEX."</i>`
        );
    }
    const lines = phones.map((p, i) => {
        const active = activeWASessions.has(p);
        return `${active ? '🟢' : '⏳'} <b>${i + 1}.</b> <code>+${p}</code> — ${active ? 'Connected' : 'Offline'}`;
    }).join('\n');
    return (
        `📱 <b>MY SESSIONS (${phones.length})</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
        `${lines}\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n<i>Tap a number below to manage it.</i>`
    );
}

function formatRuntimeMs(ms) {
    if (!ms || ms <= 0) return 'Unknown';
    const s = Math.floor(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60), d = Math.floor(h / 24);
    if (d > 0) return `${d}d ${h % 24}h ${m % 60}m`;
    if (h > 0) return `${h}h ${m % 60}m`;
    if (m > 0) return `${m}m ${s % 60}s`;
    return `${s}s`;
}

function formatRuntime(seconds) {
    const pad = s => (s < 10 ? '0' + s : s);
    return `${pad(Math.floor(seconds / 3600))}h ${pad(Math.floor((seconds % 3600) / 60))}m ${pad(Math.floor(seconds % 60))}s`;
}

async function sendFreshMenu(chatId, name, tgId) {
    const caption = welcomeCaption(name);
    const kb = mainMenuKb(tgId);
    if (fs.existsSync(BANNER_IMG)) {
        await bot.sendPhoto(chatId, BANNER_IMG, { caption, parse_mode: 'HTML', reply_markup: kb });
    } else {
        await bot.sendMessage(chatId, caption, { parse_mode: 'HTML', reply_markup: kb });
    }
}

async function sendMainMenu(chatId, name, tgId, editMsgId = null) {
    if (editMsgId) {
        try {
            await bot.editMessageCaption(welcomeCaption(name), {
                chat_id: chatId, message_id: editMsgId,
                parse_mode: 'HTML', reply_markup: mainMenuKb(tgId)
            });
            return;
        } catch {}
    }
    await sendFreshMenu(chatId, name, tgId);
}

function deleteSessionFull(phoneNumber) {
    if (activeConns.has(phoneNumber)) {
        try {
            const liveConn = activeConns.get(phoneNumber);
            activeConns.delete(phoneNumber);
            activeWASessions.delete(phoneNumber);
            liveConn.ev.removeAllListeners();
            liveConn.end();
        } catch {}
    }
    const sp = path.join(__dirname, 'sessions', `session_${phoneNumber}`);
    try { if (fs.existsSync(sp)) fs.rmSync(sp, { recursive: true, force: true }); } catch {}
    for (const [chatId, sessions] of Object.entries(connectedUsers)) {
        connectedUsers[chatId] = sessions.filter(s => s.phoneNumber !== phoneNumber);
        if (connectedUsers[chatId].length === 0) delete connectedUsers[chatId];
    }
    saveConnectedUsers();
    pairingCallbacks.delete(phoneNumber);
}

// ── /start & /menu ────────────────────────────────────────────────────────────
const _startDebounce = {};
bot.onText(/^\/(start|menu)/, async (msg) => {
    const chatId = msg.chat.id;
    const now = Date.now();
    if (_startDebounce[chatId] && now - _startDebounce[chatId] < 3000) return;
    _startDebounce[chatId] = now;
    const tgId = String(msg.from.id);
    const name = msg.from?.first_name || 'there';
    if (!userState[chatId]) userState[chatId] = {};
    userState[chatId].state = 'idle';
    await sendFreshMenu(chatId, name, tgId).catch(() => {});
});

// ── /broadcast ────────────────────────────────────────────────────────────────
bot.onText(/\/broadcast (.+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const senderId = String(msg.from.id);
    if (!isOwnerTG(senderId)) return bot.sendMessage(chatId, '⛔ Owner only.');
    const message = match[1];
    const bcId = `${senderId}_${Date.now()}`;
    pendingBroadcasts.set(bcId, { message, senderId });
    bot.sendMessage(chatId,
        `📢 <b>BROADCAST CONFIRM</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
        `👥 <b>Recipients:</b> ${Object.keys(connectedUsers).length} user(s)\n` +
        `📝 <b>Preview:</b>\n${message.slice(0, 200)}${message.length > 200 ? '...' : ''}\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️`,
        { parse_mode: 'HTML', reply_markup: { inline_keyboard: [[
            { text: '✅ Send Now', callback_data: `bc_confirm~${bcId}` },
            { text: '❌ Cancel', callback_data: `bc_cancel~${bcId}` }
        ]] } }
    );
});

// ── /connect (text command — backward compat) ────────────────────────────────
bot.onText(/\/connect(?: (\d+))?/, async (msg, match) => {
    const chatId = msg.chat.id;
    const phoneNumber = match[1];
    if (!phoneNumber) return bot.sendMessage(chatId, `⚠️ Usage: <code>/connect 254712345678</code>`, { parse_mode: 'HTML' });
    await startNewSession(chatId, String(msg.from.id), phoneNumber, msg.from?.first_name || 'there');
});

// ── /delsession (text command — backward compat) ─────────────────────────────
bot.onText(/\/delsession (\d+)/, async (msg, match) => {
    const chatId = msg.chat.id;
    const phoneNumber = match[1];
    const sessionExists = fs.existsSync(path.join(__dirname, 'sessions', `session_${phoneNumber}`));
    const connExists = activeConns.has(phoneNumber);
    if (!sessionExists && !connExists) return bot.sendMessage(chatId, `❌ No session found for <code>+${phoneNumber}</code>.`, { parse_mode: 'HTML' });
    const owner = getSessionOwner(phoneNumber);
    if (owner && owner !== String(chatId)) return bot.sendMessage(chatId, `⛔ That session belongs to another user.`, { parse_mode: 'HTML' });
    deleteSessionFull(phoneNumber);
    bot.sendMessage(chatId, `✅ Session for <code>+${phoneNumber}</code> has been disconnected and deleted.`, { parse_mode: 'HTML' });
});

// ── /runtime ──────────────────────────────────────────────────────────────────
bot.onText(/\/runtime/, (msg) => {
    const chatId = msg.chat.id;
    if (!isOwnerTG(msg.from.id)) return bot.sendMessage(chatId, '⛔ Owner only.');
    const uptime = Math.floor((Date.now() - startTime) / 1000);
    bot.sendMessage(chatId, `⚡ Bot has been running for: <b>${formatRuntime(uptime)}</b>`, { parse_mode: 'HTML' });
});

// ── /status ───────────────────────────────────────────────────────────────────
bot.onText(/\/status/, (msg) => {
    const chatId = msg.chat.id;
    if (!isOwnerTG(msg.from.id)) return bot.sendMessage(chatId, '⛔ Owner only.');
    bot.sendMessage(chatId, allSessionsText(), { parse_mode: 'HTML', reply_markup: BACK_KB });
});

// ── /help ─────────────────────────────────────────────────────────────────────
bot.onText(/\/help/, (msg) => {
    bot.sendMessage(msg.chat.id, HELP_TEXT, { parse_mode: 'HTML', reply_markup: BACK_KB });
});

// ── Inline callback handler ───────────────────────────────────────────────────
bot.on('callback_query', async (query) => {
    const chatId = query.message.chat.id;
    const msgId  = query.message.message_id;
    const tgId   = String(query.from.id);
    const name   = query.from?.first_name || 'there';
    const data   = query.data;
    try { await bot.answerCallbackQuery(query.id); } catch {}

    async function editOrSend(text, kb) {
        try {
            await bot.editMessageCaption(text, { chat_id: chatId, message_id: msgId, parse_mode: 'HTML', reply_markup: kb });
        } catch {
            try {
                await bot.editMessageText(text, { chat_id: chatId, message_id: msgId, parse_mode: 'HTML', reply_markup: kb });
            } catch {
                await bot.sendMessage(chatId, text, { parse_mode: 'HTML', reply_markup: kb });
            }
        }
    }

    if (data === 'menu') {
        if (!userState[chatId]) userState[chatId] = {};
        userState[chatId].state = 'idle';
        await sendMainMenu(chatId, name, tgId, msgId);

    } else if (data === 'help') {
        await editOrSend(HELP_TEXT, BACK_KB);

    } else if (data === 'contact') {
        await editOrSend(CONTACT_TEXT, BACK_KB);

    } else if (data === 'link') {
        if (!userState[chatId]) userState[chatId] = {};
        userState[chatId].state = 'awaiting_number';
        await editOrSend(
            `⚡ <b>LINK YOUR WHATSAPP</b>\n\n<i>Almost there — just one step!</i>\n\n` +
            `〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
            `📲 Send your phone number with country code:\n\n<code>254712345678</code>\n\n` +
            `〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
            `✅ No + sign or spaces\n✅ Include your country code\n✅ Link as many numbers as you want`,
            BACK_KB
        );

    } else if (data === 'my_sessions') {
        const phones = getUserSessions(chatId);
        await editOrSend(mySessionsText(phones), phones.length ? sessionsListKeyboard(phones) : BACK_KB);

    } else if (data.startsWith('session_info_')) {
        const phone = data.replace('session_info_', '');
        await editOrSend(sessionInfoText(phone), sessionKeyboard(phone));

    } else if (data.startsWith('delete_ask_')) {
        const phone = data.replace('delete_ask_', '');
        await editOrSend(
            `⚠️ <b>CONFIRM REMOVAL</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
            `Are you sure you want to remove:\n\n📱 <code>+${phone}</code>\n\n` +
            `This will <b>disconnect</b> the bot and <b>delete all session files</b>.\n\n` +
            `🔴 <b>This action cannot be undone!</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️`,
            confirmDeleteKeyboard(phone)
        );

    } else if (data.startsWith('delete_confirm_')) {
        const phone = data.replace('delete_confirm_', '');
        const owner = getSessionOwner(phone);
        if (owner && owner !== tgId && !isOwnerTG(tgId)) {
            return editOrSend(`⛔ You cannot remove that session — it belongs to another user.`, BACK_KB);
        }
        deleteSessionFull(phone);
        if (userState[chatId]) userState[chatId].state = 'idle';
        const remaining = getUserSessions(chatId);
        await editOrSend(
            `✅ <b>SESSION REMOVED</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
            `The session for <code>+${phone}</code> has been removed.\n\n` +
            `${remaining.length
                ? `📱 You still have <b>${remaining.length}</b> active session(s).`
                : `😶 You have <b>no more active sessions</b>.\n\nTap ⚡ <b>Link My WhatsApp</b> to add a new one!`
            }\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️`,
            remaining.length ? sessionsListKeyboard(remaining) : BACK_KB
        );

    } else if (data === 'owner_all_sessions') {
        if (!isOwnerTG(tgId)) return bot.answerCallbackQuery(query.id, { text: '❌ Owner only.', show_alert: true });
        await editOrSend(allSessionsText(), { inline_keyboard: [
            [{ text: '🔄 Refresh', callback_data: 'owner_all_sessions' }, { text: '⏱️ All Runtimes', callback_data: 'owner_all_runtimes' }],
            [{ text: '🏠 Back to Home', callback_data: 'menu' }]
        ]});

    } else if (data === 'owner_all_runtimes') {
        if (!isOwnerTG(tgId)) return bot.answerCallbackQuery(query.id, { text: '❌ Owner only.', show_alert: true });
        await editOrSend(allRuntimesText(), { inline_keyboard: [
            [{ text: '🔄 Refresh', callback_data: 'owner_all_runtimes' }, { text: '📊 All Sessions', callback_data: 'owner_all_sessions' }],
            [{ text: '🏠 Back to Home', callback_data: 'menu' }]
        ]});

    } else if (data === 'owner_clear_all_ask') {
        if (!isOwnerTG(tgId)) return bot.answerCallbackQuery(query.id, { text: '❌ Owner only.', show_alert: true });
        const count = getAllSessionFolders().length;
        await editOrSend(
            `⚠️ <b>CLEAR ALL SESSIONS</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
            `You are about to <b>disconnect and delete ALL ${count} session(s)</b>.\n\n` +
            `🔴 <b>This action cannot be undone!</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️`,
            { inline_keyboard: [[
                { text: '✅ Yes, Clear All', callback_data: 'owner_clear_all_confirm' },
                { text: '❌ Cancel', callback_data: 'menu' }
            ]]}
        );

    } else if (data === 'owner_clear_all_confirm') {
        if (!isOwnerTG(tgId)) return bot.answerCallbackQuery(query.id, { text: '❌ Owner only.', show_alert: true });
        const sessions = getAllSessionFolders();
        let cleared = 0;
        for (const s of sessions) { deleteSessionFull(s.phone); cleared++; }
        await editOrSend(
            `✅ <b>ALL SESSIONS CLEARED</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
            `🗑️ <b>${cleared}</b> session(s) disconnected and removed.\n\n` +
            `Tap ⚡ <b>Link My WhatsApp</b> to start fresh!\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️`,
            BACK_KB
        );

    } else if (data.startsWith('bc_confirm~')) {
        if (!isOwnerTG(tgId)) return;
        const bcId = data.slice(11);
        const pending = pendingBroadcasts.get(bcId);
        if (!pending) return bot.sendMessage(chatId, '⚠️ Broadcast expired or already sent.');
        pendingBroadcasts.delete(bcId);
        bot.editMessageReplyMarkup({ inline_keyboard: [] }, { chat_id: chatId, message_id: msgId }).catch(() => {});
        const recipients = Object.keys(connectedUsers);
        let success = 0, failed = 0;
        for (const uid of recipients) {
            try { await bot.sendMessage(uid, `📢 <b>Broadcast from ZYNEX-MD:</b>\n\n${pending.message}`, { parse_mode: 'HTML' }); success++; }
            catch { failed++; }
        }
        bot.sendMessage(chatId,
            `📢 <b>BROADCAST DONE</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n✅ <b>Sent:</b> ${success}\n❌ <b>Failed:</b> ${failed}\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️`,
            { parse_mode: 'HTML' }
        );

    } else if (data.startsWith('bc_cancel~')) {
        if (!isOwnerTG(tgId)) return;
        pendingBroadcasts.delete(data.slice(10));
        bot.editMessageReplyMarkup({ inline_keyboard: [] }, { chat_id: chatId, message_id: msgId }).catch(() => {});
        bot.sendMessage(chatId, '❌ Broadcast cancelled.');
    }
});

// ── Phone number input ────────────────────────────────────────────────────────
bot.on('message', async (msg) => {
    const chatId = msg.chat.id;
    const tgId   = String(msg.from.id);
    const text   = (msg.text || '').trim();
    const name   = msg.from?.first_name || 'there';
    if (text.startsWith('/')) return;
    const state = userState[chatId]?.state;
    if (state !== 'awaiting_number') {
        return bot.sendMessage(chatId, `💡 Use /start to open the menu.`, { parse_mode: 'HTML' });
    }
    const phoneNumber = text.replace(/[^0-9]/g, '');
    if (phoneNumber.length < 10) {
        return bot.sendMessage(chatId,
            `❌ <b>Invalid number.</b>\n\nSend your full number with country code:\n<code>254712345678</code>`,
            { parse_mode: 'HTML' }
        );
    }
    await startNewSession(chatId, tgId, phoneNumber, name);
});

// ── startNewSession: core pairing flow ───────────────────────────────────────
async function startNewSession(chatId, tgId, phoneNumber, name) {
    if (activeWASessions.has(phoneNumber)) {
        return bot.sendMessage(chatId,
            `⚠️ <b>Already Active</b>\n\nA session for <code>+${phoneNumber}</code> is already running.\nUse 📱 <b>My Sessions</b> to manage it.`,
            { parse_mode: 'HTML', reply_markup: BACK_KB }
        );
    }
    const existingOwner = getSessionOwner(phoneNumber);
    if (existingOwner && existingOwner !== String(chatId)) {
        return bot.sendMessage(chatId,
            `❌ <b>Number Already Registered</b>\n\n<code>+${phoneNumber}</code> is already linked to another account.`,
            { parse_mode: 'HTML', reply_markup: BACK_KB }
        );
    }
    if (userState[chatId]) userState[chatId].state = 'processing';

    await bot.sendMessage(chatId,
        `⏳ <b>GENERATING YOUR CODE...</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
        `📞 Number: <code>+${phoneNumber}</code>\n\n` +
        `🔄 <i>Connecting to WhatsApp servers...</i>\n⚡ <i>This takes just a few seconds!</i>`,
        { parse_mode: 'HTML' }
    );

    const sessionPath = path.join(__dirname, 'sessions', `session_${phoneNumber}`);
    if (!fs.existsSync(sessionPath)) fs.mkdirSync(sessionPath, { recursive: true });

    pairingCallbacks.set(phoneNumber, {
        onPairingCode(code) {
            bot.sendMessage(chatId,
                `🔑 <b>YOUR PAIRING CODE IS READY!</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
                `🔐 <b>Code:</b>\n<code>${code}</code>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
                `🚀 <b>Enter it in WhatsApp NOW:</b>\n\n` +
                `👉 <b>1.</b> Open WhatsApp on your phone\n` +
                `👉 <b>2.</b> Go to ⋮ → <b>Linked Devices</b>\n` +
                `👉 <b>3.</b> Tap <b>Link with Phone Number</b>\n` +
                `👉 <b>4.</b> Type the code above — <b>Done! 🎉</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
                `⚠️ <i>Code expires in 60 seconds — act fast!</i>`,
                { parse_mode: 'HTML', reply_markup: codeKeyboard(code) }
            ).catch(e => console.error(`[${phoneNumber}] Failed to send pairing code to Telegram:`, e.message));
        },
        onConnected() {
            if (userState[chatId]) userState[chatId].state = 'idle';
            bot.sendMessage(chatId,
                `🎉 <b>BOT IS LIVE!</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
                `✅ <code>+${phoneNumber}</code> is now connected!\n\n` +
                `⚡ <b>What's next:</b>\n` +
                `• Your bot is loading — ready in seconds\n` +
                `• Open WhatsApp and type <b>.menu</b>\n` +
                `• Manage this bot under 📱 <b>My Sessions</b>\n\n〰️〰️〰️〰️〰️〰️〰️〰️〰️〰️\n\n` +
                `💬 <i>"Your group deserves a bot. Make it ZYNEX."</i>`,
                { parse_mode: 'HTML', reply_markup: sessionKeyboard(phoneNumber) }
            ).catch(e => console.error(`[${phoneNumber}] Failed to send connected msg to Telegram:`, e.message));
        },
        onPairingFailed(err) {
            if (userState[chatId]) userState[chatId].state = 'awaiting_number';
            bot.sendMessage(chatId,
                `❌ <b>Pairing Failed</b>\n\n${err?.message || 'Could not generate a code'}.\n\nTap /start to try again.`,
                { parse_mode: 'HTML' }
            ).catch(e => console.error(`[${phoneNumber}] Failed to send pairing failed msg:`, e.message));
        },
        onLoggedOut() {
            bot.sendMessage(chatId,
                `⚠️ <b>Session Ended</b>\n\n<b>+${phoneNumber}</b> was logged out.\n\nUse /start to re-link.`,
                { parse_mode: 'HTML' }
            ).catch(e => console.error(`[${phoneNumber}] Failed to send logout msg:`, e.message));
            if (userState[chatId]) userState[chatId].state = 'idle';
        }
    });

    if (pendingConnections.has(phoneNumber)) clearTimeout(pendingConnections.get(phoneNumber));
    const connectTimeout = setTimeout(() => {
        if (!activeWASessions.has(phoneNumber)) {
            bot.sendMessage(chatId,
                `⏰ <b>Code Expired</b>\n\nThe code was not entered in time.\nTap /start to try again.`,
                { parse_mode: 'HTML' }
            );
            const sp = path.join(__dirname, 'sessions', `session_${phoneNumber}`);
            try { if (fs.existsSync(sp)) fs.rmSync(sp, { recursive: true, force: true }); } catch {}
            pairingCallbacks.delete(phoneNumber);
            if (userState[chatId]) userState[chatId].state = 'idle';
        }
        pendingConnections.delete(phoneNumber);
    }, 2 * 60 * 1000);
    pendingConnections.set(phoneNumber, connectTimeout);

    startWhatsAppBot(phoneNumber, chatId).catch(err => {
        startingWASessions.delete(phoneNumber);
        bot.sendMessage(chatId,
            `❌ <b>Connection Error</b>\n\n${err.message}\n\nTap /start to try again.`,
            { parse_mode: 'HTML' }
        );
        if (userState[chatId]) userState[chatId].state = 'idle';
    });
}

// ── Load sessions & startup ───────────────────────────────────────────────────
async function loadAllSessions() {
    const sessionsDir = path.join(__dirname, 'sessions');
    if (!fs.existsSync(sessionsDir)) fs.mkdirSync(sessionsDir, { recursive: true });
    const dirs = fs.readdirSync(sessionsDir).filter(f => {
        try { return fs.statSync(path.join(sessionsDir, f)).isDirectory(); } catch { return false; }
    });

    // Load sessions in parallel batches of 5 — fast but doesn't flood WA servers
    const CONCURRENCY = 5;
    for (let i = 0; i < dirs.length; i += CONCURRENCY) {
        const batch = dirs.slice(i, i + CONCURRENCY);
        await Promise.all(batch.map(async (file) => {
            const phoneNumber = file.replace('session_', '');
            if (!activeWASessions.has(phoneNumber) && !startingWASessions.has(phoneNumber)) {
                await startWhatsAppBot(phoneNumber).catch(e =>
                    (startingWASessions.delete(phoneNumber),
                    console.error(`[loadAllSessions] ${phoneNumber}:`, e.message))
                );
            }
        }));
    }
}

// Watch sessions dir — auto-start any session folder that appears after boot
// (e.g. restored from cache by start.sh background job)
function watchSessionsDir() {
    const sessionsDir = path.join(__dirname, 'sessions');
    if (!fs.existsSync(sessionsDir)) fs.mkdirSync(sessionsDir, { recursive: true });
    try {
        fs.watch(sessionsDir, (event, filename) => {
            if (!filename || !filename.startsWith('session_')) return;
            const phoneNumber = filename.replace('session_', '');
            if (activeWASessions.has(phoneNumber) ||
                startingWASessions.has(phoneNumber) ||
                scheduledWASessionStarts.has(phoneNumber)) return;
            const sessionPath = path.join(sessionsDir, filename);
            try {
                if (fs.existsSync(sessionPath) && fs.statSync(sessionPath).isDirectory()) {
                    scheduledWASessionStarts.add(phoneNumber);
                    console.log(`[SESSION-WATCH] New session detected: ${phoneNumber} — auto-starting...`);
                    setTimeout(() => {
                        scheduledWASessionStarts.delete(phoneNumber);
                        if (activeWASessions.has(phoneNumber) || startingWASessions.has(phoneNumber)) return;
                        startWhatsAppBot(phoneNumber).catch(e => {
                            startingWASessions.delete(phoneNumber);
                            console.error(`[SESSION-WATCH] ${phoneNumber}:`, e.message);
                        });
                    }, 3000);
                }
            } catch (_) {}
        });
        console.log('[SESSION-WATCH] Watching sessions directory for new sessions...');
    } catch (e) {
        console.error('[SESSION-WATCH] Could not watch sessions dir:', e.message);
    }
}

loadConnectedUsers();
loadAllSessions().catch(err => console.log('Error loading sessions:', err));
watchSessionsDir();

const _keepAlive = setInterval(() => {}, 1000 * 60 * 5);
console.log('Telegram bot is running...');

let file = require.resolve(__filename)
fs.watchFile(file, () => {
    fs.unwatchFile(file)
    console.log(`Update ${__filename}`)
    delete require.cache[file]
    require(file)
})
