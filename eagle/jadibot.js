const { 
    makeWASocket, 
    useMultiFileAuthState, 
    fetchLatestBaileysVersion, 
    makeCacheableSignalKeyStore, 
    DisconnectReason,
    Browsers
} = require('@whiskeysockets/baileys');
const fs = require('fs');
const path = require('path');
const pino = require('pino');
const { getSessionDatabase, sessionDbContext } = require('../library/lib/sessiondb');
if (!global.subBots) global.subBots = {};
if (!global.subBotReconnectAttempts) global.subBotReconnectAttempts = {};
const MAX_SUBBOT_RECONNECTS = 2;

const SESSIONS_DIR = path.join(__dirname, '../library/database/eaglesessions');

let eagleplug = async (m, { conn, args, reply, isOwner }) => {
    if (!isOwner) return reply(global.mess.owner);

    const targetNumber = args[0] ? args[0].replace(/[^0-9]/g, '') : null;
    
    if (!targetNumber || targetNumber.length < 10) {
        return reply(`❌ Invalid phone number. Please provide a valid WhatsApp number with country code.\n\n*Example:* .rentbot 254123456789`);
    }

    if (global.subBots[targetNumber]) {
        return reply(`⚠️ A bot is already running or attempting to connect for +${targetNumber}.`);
    }

    reply(`⏳ Initializing Sub-Bot for +${targetNumber}...\nPlease wait for the pairing code...`);

    try {
        await startSubBot(targetNumber, conn, m.chat);
    } catch (e) {
        console.error('[JADIBOT ERROR]', e);
        reply(`❌ Failed to start sub-bot for +${targetNumber}. Error: ${e.message}`);
        delete global.subBots[targetNumber];
    }
};

async function startSubBot(phoneNumber, mainConn, replyChat) {
    global.subBots[phoneNumber] = 'starting';
    const sessionDb = await getSessionDatabase(phoneNumber);

    if (!fs.existsSync(SESSIONS_DIR)) fs.mkdirSync(SESSIONS_DIR, { recursive: true });

    const sessionPath = path.join(SESSIONS_DIR, `session_${phoneNumber}`);
    const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
    
    let version = [2, 3000, 1015901307];
    try {
        const verFetch = await fetchLatestBaileysVersion();
        version = verFetch.version;
    } catch (e) {}

    const subConn = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        browser: Browsers('Chrome'),
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "fatal" }).child({ level: "fatal" })),
        },
        markOnlineOnConnect: true,
        connectTimeoutMs: 60000,
    });
    subConn.sessionDb = sessionDb;

    subConn.public = true;

    let pairingTimer;
    if (!state.creds.registered) {
        pairingTimer = setTimeout(async () => {
            try {
                let code = await subConn.requestPairingCode(phoneNumber);
                code = code?.match(/.{1,4}/g)?.join("-") || code;

                // Send code directly to the target number's DM via main bot
                const notifyConn = mainConn || global.conn;
                if (notifyConn) {
                    await notifyConn.sendMessage(`${phoneNumber}@s.whatsapp.net`, {
                        text: `╭══〘 *ZYNEX JADIBOT* 〙═⊷\n┃❍ *Pairing Code:* *${code}*\n┃❍ Go to: WhatsApp ➜ Linked Devices\n┃❍ Tap *Link with Phone Number*\n┃❍ Enter the code above\n╰══════════════════⊷\n_— Powered by ZYNEX-MD 🚀_`
                    });
                }
            } catch (err) {
                if (err.message !== 'Connection Closed') {
                    console.error('[JADIBOT] Error requesting pairing code:', err?.message || err);
                    delete global.subBots[phoneNumber];
                }
            }
        }, 4000);
    }

    const subStore = {
        contacts: {},
        messages: {},
        newsletters: {},
        bind(ev) {
            ev.on('contacts.upsert', (newContacts) => {
                for (const c of newContacts) {
                    this.contacts[c.id] = c;
                }
            });
            ev.on('contacts.update', (updates) => {
                for (const u of updates) {
                    if (this.contacts[u.id]) {
                        Object.assign(this.contacts[u.id], u);
                    } else {
                        this.contacts[u.id] = u;
                    }
                }
            });
        },
        loadMessages: () => [],
        readFromFile: () => {},
        writeToFile: () => {},
    };
    subStore.bind(subConn.ev);

    patchConnection(subConn, subStore);

    subConn.ev.on('contacts.update', update => {
        for (let contact of update) {
            let id = subConn.decodeJid(contact.id);
            if (subStore.contacts) subStore.contacts[id] = {
                id,
                name: contact.notify
            };
        }
    });

    subConn.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;
        
        if (connection === 'open') {
            await saveCreds();
            global.subBots[phoneNumber] = subConn;
            subConn._subStore = subStore;
            global.subBotReconnectAttempts[phoneNumber] = 0;

            // Auto-register renter as the owner of this sub-bot session
            try {
                const subBotClean = subConn.decodeJid(subConn.user.id).replace(/[^0-9]/g, '');
                if (!global.sessionOwners) global.sessionOwners = {};
                global.sessionOwners[subBotClean] = phoneNumber;
                // Persist to config.json
                const cfgPath = path.join(__dirname, '../config.json');
                const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
                if (!cfg.sessionOwners) cfg.sessionOwners = {};
                cfg.sessionOwners[subBotClean] = phoneNumber;
                fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
            } catch (e) {
                console.error('[JADIBOT] Failed to register session owner:', e.message);
            }

            const notifyConn = mainConn || global.conn;
            if (notifyConn && replyChat) {
                notifyConn.sendMessage(replyChat, { text: `🎉 Sub-Bot for +${phoneNumber} is now CONNECTED and live!` });
            }
            console.log(`[JADIBOT] +${phoneNumber} connected successfully`);

            if (!subConn._aboutInterval) {
                const updateSubBio = async () => {
                    try {
                        const subBotNumber = subConn.decodeJid(subConn.user.id);
                        const setting = sessionDb?.data?.settings?.[subBotNumber];
                        if (!setting?.autobio) return;
                        const secs = Math.floor(process.uptime());
                        const d = Math.floor(secs / 86400);
                        const h = Math.floor((secs % 86400) / 3600);
                        const mn = Math.floor((secs % 3600) / 60);
                        const s = secs % 60;
                        const rt = (d > 0 ? d + 'd ' : '') + (h > 0 ? h + 'h ' : '') + (mn > 0 ? mn + 'm ' : '') + s + 's';
                        const now = new Date().toLocaleString('en-GB', { timeZone: 'Africa/Nairobi', dateStyle: 'short', timeStyle: 'short' });
                        await subConn.updateProfileStatus(`🟢zynex-xmd is connected | ${rt} | ${now}`);
                    } catch (e) {}
                };
                updateSubBio();
                subConn._aboutInterval = setInterval(updateSubBio, 60000);
            }
        } else if (connection === 'close') {
            if (pairingTimer) clearTimeout(pairingTimer);
            if (subConn._aboutInterval) {
                clearInterval(subConn._aboutInterval);
                subConn._aboutInterval = null;
            }
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
            
            if (shouldReconnect) {
                global.subBots[phoneNumber] = 'reconnecting';
                global.subBotReconnectAttempts[phoneNumber] = (global.subBotReconnectAttempts[phoneNumber] || 0) + 1;
                const attempt = global.subBotReconnectAttempts[phoneNumber];
                if (attempt > MAX_SUBBOT_RECONNECTS) {
                    console.log(`[JADIBOT] +${phoneNumber} max reconnect attempts (${MAX_SUBBOT_RECONNECTS}) reached. Stopping reconnects.`);
                    delete global.subBots[phoneNumber];
                    return;
                }
                const delay = Math.min(5000 * Math.pow(2, attempt - 1), 300000);
                console.log(`[JADIBOT] +${phoneNumber} disconnected, reconnecting in ${Math.round(delay / 1000)}s (attempt ${attempt}/${MAX_SUBBOT_RECONNECTS})...`);
                setTimeout(() => startSubBot(phoneNumber, mainConn, replyChat), delay);
            } else {
                const notifyConn = mainConn || global.conn;
                if (notifyConn && replyChat) {
                    notifyConn.sendMessage(replyChat, { text: `🔴 Sub-Bot for +${phoneNumber} has been Logged Out.` });
                }
                console.log(`[JADIBOT] +${phoneNumber} logged out, removing session`);
                delete global.subBots[phoneNumber];
                try {
                    if (fs.existsSync(sessionPath)) fs.rmSync(sessionPath, { recursive: true, force: true });
                } catch(e) {}
            }
        }
    });

    subConn.ev.on('creds.update', saveCreds);

    // Anticall — reject incoming calls if enabled in this session's settings
    subConn.ev.on('call', async (calls) => {
        const botJid  = subConn.decodeJid(subConn.user?.id || '') || (phoneNumber + '@s.whatsapp.net');
        const setting = sessionDb?.data?.settings?.[botJid];
        if (setting && setting.anticall) {
            for (const call of calls) {
                if (call.status === 'offer') {
                    try { await subConn.rejectCall(call.id, call.from); } catch (_) {}
                    try {
                        await subConn.sendMessage(call.from, {
                            text: `⚠️ *AUTOMATED MESSAGE* ⚠️\n\nIncoming calls are disabled for this bot. Please send a text message instead.`
                        });
                    } catch (_) {}
                }
            }
        }
    });

    subConn.ev.on('messages.upsert', async (chatUpdate) => {
        try {
            if (chatUpdate.type !== 'notify') return;

            for (let mek of chatUpdate.messages) {
                if (!mek.message) continue;
                mek.message = (Object.keys(mek.message)[0] === 'ephemeralMessage') ? mek.message.ephemeralMessage.message : mek.message;
                if (mek.key && mek.key.remoteJid === 'status@broadcast') continue;
                if (mek.key?.remoteJid?.endsWith('@newsletter')) continue;
                
                try {
                    const { smsg } = require('../library/lib/function');
                    let m = smsg(subConn, mek, subStore);
                    if (!m) continue; // smsg couldn't parse — skip silently
                    const eaglehandler = require('../eagle.js');
                    await sessionDbContext.run(sessionDb, () =>
                        eaglehandler(subConn, m, chatUpdate, subStore)
                    );
                } catch (err) {
                    const errMsg = err?.message || String(err);
                    if (
                        errMsg.includes('Bad MAC') ||
                        errMsg.includes('decrypt') ||
                        errMsg.includes('Closed session') ||
                        errMsg.includes('No matching sessions') ||
                        errMsg.includes('Connection Closed') ||
                        errMsg.includes('Connection Terminated') ||
                        errMsg.includes('Socket connection timeout') ||
                        errMsg.includes('connection to server lost')
                    ) continue;
                    process.stdout.write(`[SUB-BOT ${phoneNumber}] Handler error: ${errMsg}\n`);
                }
            }
        } catch (err) {
            const errMsg = err?.message || String(err);
            if (errMsg.includes('Bad MAC') || errMsg.includes('decrypt') || errMsg.includes('Closed session') || errMsg.includes('No matching sessions')) return;
            process.stdout.write(`[SUB-BOT ${phoneNumber}] Upsert error: ${errMsg}\n`);
        }
    });

    subConn.ev.on('group-participants.update', async (anu) => {
        try {
            const { welcome } = require('../library/lib/welcome.js');
            await sessionDbContext.run(sessionDb, () =>
                welcome(false, false, subConn, anu)
            );
        } catch (err) {
            process.stdout.write(`[SUB-BOT ${phoneNumber}] Group update error: ${err.message}\n`);
        }
    });
}

async function autoReconnectSavedSessions() {
    try {
        if (!fs.existsSync(SESSIONS_DIR)) return;
        const entries = fs.readdirSync(SESSIONS_DIR).filter(f => f.startsWith('session_'));
        if (entries.length === 0) return;

        const pending = entries.filter(e => !global.subBots[e.replace('session_', '')]);
        if (pending.length === 0) return;

        console.log(`[JADIBOT] Found ${pending.length} saved session(s). Auto-reconnecting...`);
        for (const entry of pending) {
            const phoneNumber = entry.replace('session_', '');
            try {
                await startSubBot(phoneNumber, null, null);
                await new Promise(r => setTimeout(r, 2000));
            } catch (e) {
                console.error(`[JADIBOT] Auto-reconnect failed for +${phoneNumber}:`, e.message);
            }
        }
    } catch (e) {
        console.error('[JADIBOT] autoReconnectSavedSessions error:', e.message);
    }
}

if (!global._jadibotAutoReconnectScheduled) {
    global._jadibotAutoReconnectScheduled = true;
    setTimeout(autoReconnectSavedSessions, 10000);
}

eagleplug.command = ['rentbot', 'rent', 'pair', 'subbot', 'jadibot'];
eagleplug.tags = ['owner'];
eagleplug.help = ['rentbot <phone number>'];

module.exports = eagleplug;
