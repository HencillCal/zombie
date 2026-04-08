
const { makeWASocket, getContentType, useMultiFileAuthState, fetchLatestBaileysVersion, Browsers, makeCacheableSignalKeyStore, DisconnectReason,jidDecode ,makeInMemoryStore, generateWAMessageFromContent,downloadContentFromMessage } = require("toxic-baileys");
const { Low, JSONFile } = require('./library/lib/lowdb')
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
global.db = new Low(new JSONFile(`library/database/database.json`))

global.DATABASE = global.db
global.loadDatabase = async function loadDatabase() {
  if (global.db.READ) return new Promise((resolve) => setInterval(function () { (!global.db.READ ? (clearInterval(this), resolve(global.db.data == null ? global.loadDatabase() : global.db.data)) : null) }, 1 * 1000))
  if (global.db.data !== null) return
  global.db.READ = true
  await global.db.read()
  global.db.READ = false
  global.db.data = {
    users: {},
    database: {},
    chats: {},
    game: {},
    settings: {},
    ...(global.db.data || {})
  }
  global.db.chain = _.chain(global.db.data)
}
loadDatabase()

if (global.db) setInterval(async () => {
   if (global.db.data) await global.db.write()
}, 30 * 1000)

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
const store = createToxxicStore('./store', {
  logger: pino().child({ level: 'silent', stream: 'store' }) });
const settings = require("./config.json")

// Load JSON config
const config = JSON.parse(fs.readFileSync("./config.json"));

// Replace BOT_TOKEN placeholder with env var
const BOT_TOKEN = process.env.BOT_TOKEN || config.BOT_TOKEN;

console.log("Bot Name:", config.BotName);
console.log("Token Loaded:", BOT_TOKEN ? "✅ Yes" : "❌ No");
const adminFilePath = './adminID.json';
let OWNER_ID = settings.OWNER_ID
const isReplit = !!(process.env.REPL_ID || process.env.REPLIT_CLUSTER || process.env.REPL_SLUG);
const bot = new TelegramBot(BOT_TOKEN, { polling: !isReplit });
if (isReplit) {
    console.log('[Telegram] Replit detected — polling disabled. WhatsApp bot running normally.');
} else {
    bot.on('polling_error', (err) => {
        if (err.message && err.message.includes('409 Conflict')) {
            console.warn('[Telegram] 409 Conflict: Another instance running. Stopping Telegram polling.');
            bot.stopPolling().catch(() => {});
        } else {
            console.error('[Telegram] Polling error:', err.message);
        }
    });
}
const pairingCodes = new NodeCache({ stdTTL: 3600, checkperiod: 600 });
const requestLimits = new NodeCache({ stdTTL: 120, checkperiod: 60 }); // Store request counts for 2 minutes
let connectedUsers = {}; // Maps chat IDs to phone numbers
const activeWASessions = new Set(); // Tracks currently live WA connections
const activeConns = new Map(); // Maps phoneNumber → live conn object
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
    const sessionPath = path.join(__dirname, 'sessions', `session_${phoneNumber}`);
    let bioInterval = null; // Holds the autobio timer for this connection

    // Check if the session directory exists
    if (!fs.existsSync(sessionPath)) {
        console.log(`Session directory does not exist for ${phoneNumber}.`);
        return; // Exit the function if the session does not exist
    }

    let { version, isLatest } = await fetchLatestBaileysVersion();
    if (isFirstLog) {
        console.log(`Using Baileys version: ${version} (Latest: ${isLatest})`);
        isFirstLog = false;
    }


    const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
    const msgRetryCounterCache = new NodeCache();
    const conn = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        browser: ["Ubuntu", "Opera", "100.0.4815.0"],
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "fatal" }).child({ level: "fatal" })),
        },
        markOnlineOnConnect: true,
        generateHighQualityLinkPreview: true,
        msgRetryCounterCache,
        defaultQueryTimeoutMs: undefined,
    });
    store.bind(conn.ev);
conn.decodeJid = (jid) => {
        if (!jid) return jid;
        if (/:\d+@/gi.test(jid)) {
            let decode = jidDecode(jid) || {};
            return decode.user && decode.server && `${decode.user}@${decode.server}` || jid;
        } else return jid;
    };
    // Check if session credentials are already saved
    if (conn.authState.creds.registered) {
        await saveCreds();
        console.log(`Session credentials reloaded successfully for ${phoneNumber}!`);
    } else {
        // Only generate a pairing code on the very first connection attempt — never on reconnects
        if (telegramChatId && reconnectCount === 0) {
            setTimeout(async () => {
                try {
                    let code = await conn.requestPairingCode(phoneNumber);
                    code = code?.match(/.{1,4}/g)?.join("-") || code;
                    pairingCodes.set(code, { count: 0, phoneNumber });
                    bot.sendMessage(telegramChatId, `Your Pairing Code for ${phoneNumber}: ${code}`);
                    console.log(`Your Pairing Code for ${phoneNumber}: ${code}`);
                } catch (e) {
                    console.error(`[${phoneNumber}] Failed to generate pairing code:`, e.message);
                    bot.sendMessage(telegramChatId, `⚠️ Failed to generate pairing code for ${phoneNumber}. Please try /connect again.`);
                }
            }, 3000);
        }
    }
conn.public = true
    conn.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'open') {
            reconnectCount = 0; // Reset backoff counter on successful connect
            await saveCreds();
            activeWASessions.add(phoneNumber);
            activeConns.set(phoneNumber, conn);
            // Clear any pending connect timeout for this number
            if (pendingConnections.has(phoneNumber)) {
                clearTimeout(pendingConnections.get(phoneNumber));
                pendingConnections.delete(phoneNumber);
            }
            console.log(`Credentials saved successfully for ${phoneNumber}!`);

            // Start permanent autobio timer — updates bio every 30 seconds
            if (bioInterval) clearInterval(bioInterval);
            bioInterval = setInterval(async () => {
                try {
                    const setting = global.db?.data?.settings?.[phoneNumber];
                    if (setting?.autobio) {
                        await conn.updateProfileStatus(makeBioText());
                    }
                } catch (_) {}
            }, 30 * 1000);

            // Reload persistent scheduled jobs from database
            try {
                const { reloadJobs } = require('./library/lib/schedulerdb');
                setTimeout(() => reloadJobs(conn), 3000);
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
            activeWASessions.delete(phoneNumber);
            activeConns.delete(phoneNumber);
            // Stop autobio timer when disconnected
            if (bioInterval) { clearInterval(bioInterval); bioInterval = null; }
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            const isLoggedOut = statusCode === DisconnectReason.loggedOut;
            if (!isLoggedOut) {
                // Exponential backoff: 3s, 6s, 12s, 24s — capped at 30s
                const delay = Math.min(3000 * Math.pow(2, reconnectCount), 30000);
                console.log(`[${phoneNumber}] Session closed (code ${statusCode}). Reconnecting in ${delay / 1000}s... (attempt ${reconnectCount + 1})`);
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
            const chat = global.db?.data?.chats?.[id];
            if (!chat) return;

            const botJid = (conn.user?.id || '').replace(/:\d+@/, '@');
            const ownerJids = (global.owner || []).map(n => `${n.replace(/[^0-9]/g, '')}@s.whatsapp.net`);
            const actorJid = actor || '';
            const isBotActor = actorJid === botJid;
            const isOwnerActor = ownerJids.includes(actorJid);

            if (action === 'promote' && chat.antipromote) {
                if (isBotActor || isOwnerActor) return;
                for (const jid of participants) {
                    await conn.groupParticipantsUpdate(id, [jid], 'demote').catch(() => {});
                    await conn.sendMessage(id, {
                        text: `🛡️ *Anti-Promote* active!\n\n@${jid.split('@')[0]} was auto-demoted. Only the group owner can promote admins.`,
                        contextInfo: { mentionedJid: [jid] }
                    }).catch(() => {});
                }
            }

            if (action === 'demote' && chat.antidemote) {
                if (isBotActor || isOwnerActor) return;
                for (const jid of participants) {
                    await conn.groupParticipantsUpdate(id, [jid], 'promote').catch(() => {});
                    await conn.sendMessage(id, {
                        text: `🛡️ *Anti-Demote* active!\n\n@${jid.split('@')[0]} was auto-promoted back. Only the group owner can demote admins.`,
                        contextInfo: { mentionedJid: [jid] }
                    }).catch(() => {});
                }
            }

            // Antifake enforcement — remove members with foreign country codes on join
            if (action === 'add' && chat.antifake && chat.antifakeCode) {
                for (const jid of participants) {
                    const num = jid.split('@')[0];
                    if (!num.startsWith(chat.antifakeCode)) {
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
            require("./eagle.js")(conn, m, chatUpdate, store);
        } catch (err) {
            console.log(err);
        }
    });
    return conn;

}
bot.onText(/\/broadcast (.+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const senderId = msg.from.id.toString();
  const message = match[1];

  if (senderId !== String(OWNER_ID)) {
    return bot.sendMessage(chatId, '⛔ This command is restricted to the bot owner only.');
  }

  // Count recipients
  const recipientIds = Object.keys(connectedUsers);
  const bcId = `${senderId}_${Date.now()}`;
  pendingBroadcasts.set(bcId, { message, senderId });

  return bot.sendMessage(chatId,
    `╭══〘 *📢 BROADCAST CONFIRM* 〙═⊷\n┃❍ *Recipients:* ${recipientIds.length} Telegram user(s)\n┃❍ *Message Preview:*\n┃❍ ${message.slice(0, 200)}${message.length > 200 ? '...' : ''}\n╰══════════════════\n\nConfirm broadcast?`,
    {
      parse_mode: 'Markdown',
      reply_markup: {
        inline_keyboard: [[
          { text: '✅ Send Now', callback_data: `bc_confirm~${bcId}` },
          { text: '❌ Cancel',   callback_data: `bc_cancel~${bcId}` },
        ]]
      }
    }
  );
});

// Handle /connect command
bot.onText(/\/connect(?: (\d+))?/, async (msg, match) => {
  const chatId = msg.chat.id;
  const phoneNumber = match[1];

  if (!phoneNumber) {
    return bot.sendMessage(chatId, '⚠️ Please provide a phone number.\nExample: /connect 254712345678');
  }

  // Block if number is already owned by a DIFFERENT Telegram user
  const existingOwner = getSessionOwner(phoneNumber);
  if (existingOwner && existingOwner !== String(chatId)) {
    return bot.sendMessage(chatId, `⛔ *${phoneNumber}* is already linked by another user. You cannot connect it.`, { parse_mode: 'Markdown' });
  }

  // Block if already connected by this same user
  const isAlreadyMine = connectedUsers[chatId] && connectedUsers[chatId].some(u => u.phoneNumber === phoneNumber);
  if (isAlreadyMine) {
    return bot.sendMessage(chatId, `ℹ️ *${phoneNumber}* is already connected under your account. Use /delsession to remove it first.`, { parse_mode: 'Markdown' });
  }

  const sessionPath = path.join(__dirname, 'sessions', `session_${phoneNumber}`);

  // Cancel any previous pending connect for the same number
  if (pendingConnections.has(phoneNumber)) {
    clearTimeout(pendingConnections.get(phoneNumber));
  }

  // Set a 2-minute timeout — if WA doesn't connect, clean up
  const connectTimeout = setTimeout(() => {
    if (!activeWASessions.has(phoneNumber)) {
      bot.sendMessage(chatId,
        `⏰ *Connection timed out* for \`${phoneNumber}\`.\nThe pairing code was not used within 2 minutes.\nPlease run /connect again if you still want to connect.`,
        { parse_mode: 'Markdown' }
      );
      // Clean up the session folder so it doesn't persist as a ghost session
      const sp = path.join(__dirname, 'sessions', `session_${phoneNumber}`);
      try { if (fs.existsSync(sp)) fs.rmSync(sp, { recursive: true, force: true }); } catch (_) {}
    }
    pendingConnections.delete(phoneNumber);
  }, 2 * 60 * 1000);
  pendingConnections.set(phoneNumber, connectTimeout);

  if (!fs.existsSync(sessionPath)) {
    fs.mkdirSync(sessionPath, { recursive: true });
    console.log(`Session directory created for ${phoneNumber}.`);
    bot.sendMessage(chatId, `✅ Session created for *${phoneNumber}*. Generating pairing code...\n⏰ You have *2 minutes* to scan/enter the code.`, { parse_mode: 'Markdown' });
    startWhatsAppBot(phoneNumber, chatId).catch(err => {
      console.log('Error:', err);
      bot.sendMessage(chatId, '❌ An error occurred while connecting. Please try again.');
    });
  } else {
    bot.sendMessage(chatId, `ℹ️ A session for *${phoneNumber}* already exists. Reconnecting...`, { parse_mode: 'Markdown' });
    startWhatsAppBot(phoneNumber, chatId).catch(err => {
      console.log('Error:', err);
      bot.sendMessage(chatId, '❌ An error occurred while reconnecting. Please try again.');
    });
  }
});
function formatRuntime(seconds) {
  const pad = (s) => (s < 10 ? '0' + s : s);
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return `${pad(hrs)}h ${pad(mins)}m ${pad(secs)}s`;
}
 //Handle /runtime command      
bot.onText(/\/runtime/, async (msg) => {
  const chatId = msg.chat.id;
  if (String(msg.from.id) !== String(OWNER_ID)) {
    return bot.sendMessage(chatId, '⛔ This command is restricted to the bot owner only.');
  }
  const uptime = Math.floor((Date.now() - startTime) / 1000);
  bot.sendMessage(chatId, `⚡ Bot has been running for: *${formatRuntime(uptime)}*`, { parse_mode: 'Markdown' });
});
// Handle /delsession command
bot.onText(/\/delsession (\d+)/, async (msg, match) => {
  const chatId = msg.chat.id;
  const phoneNumber = match[1];
  const sessionPath = path.join(__dirname, 'sessions', `session_${phoneNumber}`);

  try {
    const sessionExists = fs.existsSync(sessionPath);
    const connExists = activeConns.has(phoneNumber);

    if (!sessionExists && !connExists) {
      return bot.sendMessage(chatId, `❌ No session found for *${phoneNumber}*.`, { parse_mode: 'Markdown' });
    }

    // Ownership check: block if the number belongs to a different Telegram user
    const owner = getSessionOwner(phoneNumber);
    if (owner && owner !== String(chatId)) {
      return bot.sendMessage(chatId, `⛔ You cannot delete *${phoneNumber}* — it belongs to another user.`, { parse_mode: 'Markdown' });
    }

    // Close the live WhatsApp connection first
    if (connExists) {
      try {
        const liveConn = activeConns.get(phoneNumber);
        activeConns.delete(phoneNumber);
        activeWASessions.delete(phoneNumber);
        liveConn.ev.removeAllListeners();
        liveConn.end();
      } catch (_) {}
    }

    // Delete the session folder
    if (sessionExists) {
      fs.rmSync(sessionPath, { recursive: true, force: true });
    }

    // Remove from connectedUsers tracking
    const ownerKey = owner || String(chatId);
    if (connectedUsers[ownerKey]) {
      connectedUsers[ownerKey] = connectedUsers[ownerKey].filter(u => u.phoneNumber !== phoneNumber);
      if (connectedUsers[ownerKey].length === 0) delete connectedUsers[ownerKey];
    }
    saveConnectedUsers();

    bot.sendMessage(chatId, `✅ Session for *${phoneNumber}* has been disconnected and deleted.`, { parse_mode: 'Markdown' });
  } catch (error) {
    console.error('Error deleting session:', error);
    bot.sendMessage(chatId, '❌ Failed to delete session. Please try again.');
  }
});
    
            
     
// Handle /help command
bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  const isOwner = String(msg.from.id) === String(OWNER_ID);
  const publicCmds = `╭══〘 *📖 ZYNEX-MD HELP* 〙═⊷
┃❍ /start — Show main menu & buttons
┃❍ /connect <number> — Connect a WhatsApp number
┃❍ /delsession <number> — Delete a session
┃❍ /help — Show this help message
╰══════════════════`;
  const ownerCmds = `\n╭══〘 *🔐 OWNER COMMANDS* 〙═⊷
┃❍ /status — View all connected sessions
┃❍ /runtime — View bot uptime
┃❍ /broadcast <msg> — Broadcast to all users
╰══════════════════`;
  bot.sendMessage(chatId, isOwner ? publicCmds + ownerCmds : publicCmds, { parse_mode: 'Markdown' });
});

// Handle /menu command

bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const imageUrl = 'https://files.catbox.moe/xwugjv.jpg';

  const menuText = `╭══〘 *𝗭𝗬𝗡𝗘𝗫-𝗠𝗗* 〙═⊷
┃❍ *Owner:* 𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘
┃❍ *Version:* 2.0.0
┃❍ *Platform:* WhatsApp + Telegram
┃❍ *Status:* 🟢 Online
╰══════════════════`;

  const options = {
    caption: menuText,
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [
          { text: '🔗 Connect', callback_data: 'cmd_connect' },
          { text: '🗑️ Del Session', callback_data: 'cmd_delsession' }
        ],
        [
          { text: '📊 Status', callback_data: 'cmd_status' },
          { text: '⏱️ Runtime', callback_data: 'cmd_runtime' }
        ],
        [
          { text: '📋 My Sessions', callback_data: 'my_sessions' }
        ],
        [
          { text: '🌐 Website', url: 'https://website.lordeagle.tech' },
          { text: '👨‍💻 GitHub', url: 'https://github.com/lordeagle-tech/zynexv2' }
        ],
        [
          { text: '📞 Contact Owner', url: 'https://wa.me/254717459770' },
          { text: '📡 Telegram', url: 'https://t.me/Eagle1591' }
        ]
      ]
    }
  };

  bot.sendPhoto(chatId, imageUrl, options);
});

const CMD_INFO = {
  cmd_connect: `╭══〘 *🔗 CONNECT* 〙═⊷\n┃❍ *Usage:* /connect <wa\\_number>\n┃❍ *Example:* /connect 254712345678\n┃❍ *Note:* Use full number with country code\n╰══════════════════`,
  cmd_delsession: `╭══〘 *🗑️ DEL SESSION* 〙═⊷\n┃❍ *Usage:* /delsession <wa\\_number>\n┃❍ *Example:* /delsession 254712345678\n┃❍ *Note:* Disconnects and removes the session\n╰══════════════════`,
  cmd_status: `╭══〘 *📊 STATUS* 〙═⊷\n┃❍ *Usage:* /status\n┃❍ *Shows:* All connected WhatsApp numbers\n┃❍ *Info:* Uptime per connection\n╰══════════════════`,
  cmd_runtime: `╭══〘 *⏱️ RUNTIME* 〙═⊷\n┃❍ *Usage:* /runtime\n┃❍ *Shows:* How long the bot has been running\n╰══════════════════`,
};

bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const userId = String(query.from.id);
  const data = query.data;
  bot.answerCallbackQuery(query.id);

  // ── Command info buttons ──────────────────────────────────────────
  if (CMD_INFO[data]) {
    const ownerOnlyButtons = ['cmd_status', 'cmd_runtime'];
    if (ownerOnlyButtons.includes(data) && userId !== String(OWNER_ID)) {
      return bot.sendMessage(chatId, '⛔ This feature is restricted to the bot owner only.');
    }
    return bot.sendMessage(chatId, CMD_INFO[data], { parse_mode: 'Markdown' });
  }

  // ── My Sessions list ─────────────────────────────────────────────
  if (data === 'my_sessions') {
    const isOwner = userId === String(OWNER_ID);
    let allSessions = [];

    if (isOwner) {
      // Owner sees ALL sessions from every Telegram user
      for (const [tid, sessions] of Object.entries(connectedUsers)) {
        if (Array.isArray(sessions)) {
          sessions.forEach(s => allSessions.push({ telegramId: tid, phoneNumber: s.phoneNumber }));
        }
      }
    } else {
      // Regular user sees only their own sessions
      const mine = connectedUsers[chatId] || [];
      mine.forEach(s => allSessions.push({ telegramId: String(chatId), phoneNumber: s.phoneNumber }));
    }

    if (!allSessions.length) {
      return bot.sendMessage(chatId,
        `╭══〘 *📋 MY SESSIONS* 〙═⊷\n┃❍ No WhatsApp sessions connected.\n┃❍ Use /connect to add one.\n╰══════════════════`,
        { parse_mode: 'Markdown' }
      );
    }
    const title = isOwner ? `📋 ALL SESSIONS` : `📋 MY SESSIONS`;
    const keyboard = allSessions.map(s => {
      const status = activeWASessions.has(s.phoneNumber) ? '🟢' : '🔴';
      const label = isOwner
        ? `${status} ${s.phoneNumber} (${s.telegramId})`
        : `${status} ${s.phoneNumber}`;
      return [
        { text: label, callback_data: `noop` },
        { text: `🗑️ Delete`, callback_data: `del_req~${s.telegramId}~${s.phoneNumber}` }
      ];
    });
    return bot.sendMessage(chatId,
      `╭══〘 *${title}* 〙═⊷\n┃❍ *Total:* ${allSessions.length} session(s)\n┃❍ Tap 🗑️ Delete to remove a session\n╰══════════════════`,
      { parse_mode: 'Markdown', reply_markup: { inline_keyboard: keyboard } }
    );
  }

  // ── Broadcast confirm ─────────────────────────────────────────────
  if (data.startsWith('bc_confirm~')) {
    if (userId !== String(OWNER_ID)) return;
    const bcId = data.slice(11);
    const pending = pendingBroadcasts.get(bcId);
    if (!pending) return bot.sendMessage(chatId, '⚠️ Broadcast expired or already sent.');
    pendingBroadcasts.delete(bcId);

    bot.editMessageReplyMarkup({ inline_keyboard: [] }, { chat_id: chatId, message_id: query.message.message_id }).catch(() => {});
    const recipients = Object.keys(connectedUsers);
    let success = 0, failed = 0;
    for (const uid of recipients) {
      try {
        await bot.sendMessage(uid, `📢 *Broadcast from ZYNEX-MD:*\n\n${pending.message}`, { parse_mode: 'Markdown' });
        success++;
      } catch { failed++; }
    }
    return bot.sendMessage(chatId,
      `╭══〘 *📢 BROADCAST DONE* 〙═⊷\n┃❍ *Sent:* ✅ ${success}\n┃❍ *Failed:* ❌ ${failed}\n╰══════════════════`,
      { parse_mode: 'Markdown' }
    );
  }

  if (data.startsWith('bc_cancel~')) {
    if (userId !== String(OWNER_ID)) return;
    const bcId = data.slice(10);
    pendingBroadcasts.delete(bcId);
    return bot.editMessageReplyMarkup({ inline_keyboard: [] }, { chat_id: chatId, message_id: query.message.message_id })
      .then(() => bot.sendMessage(chatId, '❌ Broadcast cancelled.'))
      .catch(() => bot.sendMessage(chatId, '❌ Broadcast cancelled.'));
  }

  // ── Delete session ────────────────────────────────────────────────
  if (data.startsWith('del_req~')) {
    const parts = data.split('~');
    const ownerChatId = parts[1];
    const phoneNumber = parts[2];
    // Owner can delete any session; regular users can only delete their own
    if (userId !== String(OWNER_ID) && ownerChatId !== String(chatId)) {
      return bot.sendMessage(chatId, '⛔ You can only delete your own sessions.');
    }
    return performDelete(chatId, phoneNumber, ownerChatId);
  }
});


bot.onText(/\/status/, (msg) => {
    const chatId = msg.chat.id;
    if (String(msg.from.id) !== String(OWNER_ID)) {
        return bot.sendMessage(chatId, '⛔ This command is restricted to the bot owner only.');
    }
    // Owner sees ALL connected numbers across every Telegram user
    let allNumbers = [];
    for (const [tid, sessions] of Object.entries(connectedUsers)) {
        if (Array.isArray(sessions)) {
            sessions.forEach(u => allNumbers.push({ telegramId: tid, phoneNumber: u.phoneNumber, connectedAt: u.connectedAt }));
        }
    }
    if (allNumbers.length > 0) {
        let statusText = `╭══〘 *📊 BOT STATUS* 〙═⊷\n┃❍ *Total Sessions:* ${allNumbers.length}\n`;
        allNumbers.forEach(u => {
            const uptime = Math.floor((Date.now() - u.connectedAt) / 1000);
            statusText += `┃❍ 📱 \`${u.phoneNumber}\` (${u.telegramId}) — ${formatRuntime(uptime)}\n`;
        });
        statusText += `╰══════════════════`;
        bot.sendMessage(chatId, statusText, { parse_mode: 'Markdown' });
    } else {
        bot.sendMessage(chatId, `╭══〘 *📊 BOT STATUS* 〙═⊷\n┃❍ No WhatsApp sessions connected.\n╰══════════════════`, { parse_mode: 'Markdown' });
    }
});

// Function to load all session files
async function loadAllSessions() {
    const sessionsDir = path.join(__dirname, 'sessions');
    if (!fs.existsSync(sessionsDir)) {
        fs.mkdirSync(sessionsDir);
    }

    const sessionFiles = fs.readdirSync(sessionsDir);
    for (const file of sessionFiles) {
        const phoneNumber = file.replace('session_', '');
        await startWhatsAppBot(phoneNumber);
    }
}

// Ensure all sessions are loaded on startup
loadConnectedUsers(); // Load Connected users from the JSON file
loadAllSessions().catch(err => {
    console.log('Error loading sessions:', err);
});

// Keepalive — prevents Node from exiting when Telegram polling is disabled (Replit dev mode)
const _keepAlive = setInterval(() => {}, 1000 * 60 * 5);

// Start the bot
console.log('Telegram bot is running...');


let file = require.resolve(__filename)
fs.watchFile(file, () => {
    fs.unwatchFile(file)
    console.log(`Update ${__filename}`)
    delete require.cache[file]
    require(file)
})
