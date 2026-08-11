require("./zynex")
const { downloadContentFromMessage, proto, generateWAMessage, getContentType, prepareWAMessageMedia, generateWAMessageFromContent, GroupSettingChange, jidDecode, WAGroupMetadata, emitGroupParticipantsUpdate, emitGroupUpdate, generateMessageID, jidNormalizedUser, generateForwardMessageContent, WAGroupInviteMessageGroupMetadata, GroupMetadata, Headers, delay, WA_DEFAULT_EPHEMERAL, WADefault, getAggregateVotesInPollMessage, generateWAMessageContent, areJidsSameUser, useMultiFileAuthState, fetchLatestBaileysVersion, makeCacheableSignalKeyStore, makeWaconnet, makeInMemoryStore, MediaType, WAMessageStatus, downloadAndSaveMediaMessage, AuthenticationState, initInMemoryKeyStore, MiscMessageGenerationOptions, useSingleFileAuthState, BufferJSON, WAMessageProto, MessageOptions, WAFlag, WANode, WAMetric, ChatModification, MessageTypeProto, WALocationMessage, ReconnectMode, WAContextInfo, ProxyAgent, waChatKey, MimetypeMap, MediaPathMap, WAContactMessage, WAContactsArrayMessage, WATextMessage, WAMessageContent, WAMessage, BaileysError, WA_MESSAGE_STATUS_TYPE, MediaConnInfo, URL_REGEX, WAUrlInfo, WAMediaUpload, mentionedJid, processTime, Browser, MessageType,
Presence, WA_MESSAGE_STUB_TYPES, Mimetype, relayWAMessage, Browsers, DisconnectReason, WAconnet, getStream, WAProto, isBaileys, AnyMessageContent, templateMessage, InteractiveMessage, Header } = require('@ostyado/baileys')
///package depedencies///////////////
const os = require('os')
const fs = require('fs')
const fg = require('api-dylux')
const fetch = require('node-fetch');
const axios = require('axios')
const { exec, execSync } = require("child_process")
const chalk = require('chalk')
const cheerio = require('cheerio');
const crypto = require('crypto');
const nou = require('node-os-utils')
const moment = require('moment-timezone');
const path = require ('path');
const util = require('util');
const didyoumean = require('didyoumean');
const similarity = require('similarity');
const speed = require('performance-now')
const { Sticker } = require('wa-sticker-formatter');
const { igdl } = require("btch-downloader");
const yts = require ('yt-search');
const { sendButtons } = require('gifted-btns');
const { appname,antidel, herokuapi} = require("./set.js");
///////////database access/////////////////
const { addPremiumUser, delPremiumUser } = require("./library/lib/premiun");
const { color, bgcolor } = require('./library/lib/color.js');
const { isRateLimited, isFlooding } = require('./library/lib/ratelimit');
const { getPrefix: getUserPrefix } = require('./library/lib/userprefix');
// Top-level require so it's only evaluated once, not on every message
const _lib = require('./library/lib/function');

// Premium cache — refreshed every 60 seconds instead of every message
let _premiumCache = null;
let _premiumCacheTs = 0;
function getPremiumUsers() {
    const now = Date.now();
    if (!_premiumCache || now - _premiumCacheTs > 60000) {
        try { _premiumCache = JSON.parse(fs.readFileSync('./library/database/premium.json')); } catch { _premiumCache = []; }
        _premiumCacheTs = now;
    }
    return _premiumCache;
}

// Group metadata cache — avoids a WA network round-trip on every group message
const _groupMetaCache = new Map();
async function getCachedGroupMeta(conn, jid) {
    const cached = _groupMetaCache.get(jid);
    if (cached && Date.now() - cached.ts < 90000) return cached.data;
    let meta = await conn.groupMetadata(jid).catch(() => null);
    if (!meta?.participants) {
        await new Promise(r => setTimeout(r, 1200));
        meta = await conn.groupMetadata(jid).catch(() => ({}));
    }
    _groupMetaCache.set(jid, { data: meta || {}, ts: Date.now() });
    return meta || {};
}

/////////exports////////////////////////////////
module.exports = async (conn, m) => {
try {
const from = m.key.remoteJid
if (!m.message) return;
    var body = ((m.mtype === 'interactiveResponseMessage') ? (m.message?.interactiveResponseMessage?.nativeFlowResponseMessage?.paramsJson ? JSON.parse(m.message.interactiveResponseMessage.nativeFlowResponseMessage.paramsJson).id : '') : (m.mtype === 'conversation') ? m.message.conversation : (m.mtype == 'imageMessage') ? m.message.imageMessage.caption : (m.mtype == 'videoMessage') ? m.message.videoMessage.caption : (m.mtype == 'extendedTextMessage') ? m.message.extendedTextMessage.text : (m.mtype == 'buttonsResponseMessage') ? m.message.buttonsResponseMessage.selectedButtonId : (m.mtype == 'listResponseMessage') ? m.message.listResponseMessage.singleSelectReply.selectedRowId : (m.mtype == 'templateButtonReplyMessage') ? m.message.templateButtonReplyMessage.selectedId : (m.mtype == 'messageContextInfo') ? (m.message.buttonsResponseMessage?.selectedButtonId || m.message.listResponseMessage?.singleSelectReply.selectedRowId || m.text) : "") || ""
var msgR = m.message?.extendedTextMessage?.contextInfo?.quotedMessage;  
//////////Libraryfunction///////////////////////
const { smsg, fetchJson, getBuffer, fetchBuffer, getGroupAdmins, TelegraPh, isUrl, hitungmundur, sleep, clockString, checkBandwidth, runtime, tanggal, getRandom } = _lib
// Main Setting (Admin And Prefix )///////
const budy = (typeof m.text === 'string') ? m.text : '';
// Resolve sender first so we can look up their personal prefix
const sender = m.key.fromMe ? (conn.user.id.split(':')[0]+'@s.whatsapp.net' || conn.user.id) : (m.key.participant || m.key.remoteJid)
// Always strip domain AND device suffix to get bare number
const botNumber = conn.user.id.split('@')[0].split(':')[0];
const senderNumber = sender.split('@')[0].split(':')[0]
// Per-user prefix: each user can have their own prefix; null means use global default
const _pfx = getUserPrefix(senderNumber);
const prefix = (_pfx !== null) ? _pfx : (global.xprefix || '.');
// If prefix is '' (noprefix), any non-empty message is a command
const isCmd = prefix ? body.startsWith(prefix) : !!body.trim();
const command = isCmd ? (prefix ? body.slice(prefix.length) : body).trim().split(' ').shift().toLowerCase() : '';
const args = body.trim().split(/ +/).slice(1)
const text = q = args.join(" ")
const isNumber = x => typeof x === 'number' && !isNaN(x)
const formatJid = num => num.replace(/[^0-9]/g, '') + "@s.whatsapp.net";
const premuser = getPremiumUsers();
const pushname = m.pushName || `${senderNumber}`
const isBot = senderNumber === botNumber
const quoted = m.quoted ? m.quoted : m
const mime = (quoted.msg || quoted).mimetype || ''
const qmsg = (quoted.msg || quoted)
let groupMetadata = {}
if (m.isGroup) {
    groupMetadata = await getCachedGroupMeta(conn, from)
}
const groupName = m.isGroup ? groupMetadata.subject || '' : ''
const participants = m.isGroup ? (groupMetadata.participants || []) : []

// ── LID / KID resolver ───────────────────────────────────────────────────────
// WhatsApp @lid JIDs are opaque device identifiers — NOT phone numbers.
// GroupParticipant has { id, lid } where one is @s.whatsapp.net and one is @lid.
// We build a LID→phone map from the participant list so @lid senders are resolved
// correctly in every admin / owner check below.
const _lidToPhone = new Map();
for (const _p of participants) {
    if (_p.id && _p.lid) {
        const _phoneJid = _p.id.endsWith('@lid')
            ? (_p.lid.endsWith('@lid') ? null : _p.lid)
            : _p.id;
        const _lidJid   = _p.id.endsWith('@lid')
            ? _p.id
            : (_p.lid.endsWith('@lid') ? _p.lid : null);
        if (_phoneJid && _lidJid) _lidToPhone.set(_lidJid, _phoneJid);
    }
}
// Resolve @lid → @s.whatsapp.net using the participant map
function resolveJid(jid) {
    if (!jid) return jid;
    return jid.endsWith('@lid') ? (_lidToPhone.get(jid) || jid) : jid;
}
// Return the phone-format JID from a participant object (prefers @s.whatsapp.net)
function pJid(p) {
    if (!p?.id) return '';
    if (!p.id.endsWith('@lid')) return p.id;            // id is already phone JID
    if (p.lid && !p.lid.endsWith('@lid')) return p.lid; // lid field has phone JID
    return p.id;                                         // unresolvable — use as-is
}

// Resolve sender: if m.sender is @lid, map to phone JID via participant list
const resolvedSender    = resolveJid(m.sender || sender);
const resolvedSenderNum = resolvedSender.split('@')[0].split(':')[0].replace(/[^0-9]/g, '');

// isOwner: works for both @s.whatsapp.net and @lid senders
const _ownerNum9s  = new Set([botNumber, ...global.owner].map(v => v.replace(/[^0-9]/g, '').slice(-9)));
const _ownerJids   = new Set([botNumber, ...global.owner].map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net'));
const isOwner = !!(resolvedSender && (
    _ownerJids.has(resolvedSender) ||
    (!resolvedSender.endsWith('@lid') && _ownerNum9s.has(resolvedSenderNum.slice(-9)))
));

const isPremium = isOwner || premuser.map(u => formatJid(u.id)).includes(resolvedSender);

// groupAdmins: always phone-format JIDs (resolves @lid where possible)
const groupAdmins = m.isGroup
    ? participants.filter(p => p.admin === 'admin' || p.admin === 'superadmin').map(pJid)
    : [];

const botNum9 = botNumber.replace(/[^0-9]/g, '').slice(-9);

// isBotAdmins: uses pJid() so @lid participant entries are resolved before compare
const isBotAdmins = m.isGroup ? participants.some(p => {
    if (!p.id || (p.admin !== 'admin' && p.admin !== 'superadmin')) return false;
    const phoneJid = pJid(p);
    if (phoneJid.endsWith('@lid')) return false; // unresolvable LID — never matches
    return phoneJid.split('@')[0].split(':')[0].replace(/[^0-9]/g, '').slice(-9) === botNum9;
}) : false;

// isAdmins: uses resolvedSenderNum so @lid senders are correctly identified
const isAdmins = m.isGroup ? participants.some(p => {
    if (!p.id || (p.admin !== 'admin' && p.admin !== 'superadmin')) return false;
    const phoneJid = pJid(p);
    if (phoneJid.endsWith('@lid')) return false;
    return phoneJid.split('@')[0].split(':')[0].replace(/[^0-9]/g, '').slice(-9) === resolvedSenderNum.slice(-9);
}) : false;

const isGroupOwner = isOwner || (m.isGroup && isAdmins);
// isMainOwner: ONLY the configured owner — works for @lid senders too
const isMainOwner = !!(resolvedSender && global.owner.map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(resolvedSender));
/////////////Setting Console//////////////////
if (isCmd) console.log(chalk.black(chalk.bgWhite('[ CMD ]')), chalk.black(chalk.bgBlue(command)), chalk.magenta('from'), chalk.green(pushname), chalk.yellow(m.sender))

        
/////////quoted functions//////////////////
const _senderNum = sender?.split('@')[0] ?? 'unknown';
const fkontak = {
  key: {
    fromMe: false,
    participant: sender,
    remoteJid: from,
    id: 'ZXMD' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase(),
  },
  message: {
    contactMessage: {
      displayName: pushname,
      vcard: `BEGIN:VCARD\nVERSION:3.0\nN:;${pushname};;;;\nFN:${pushname}\nitem1.TEL;waid=${_senderNum}:${_senderNum}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`,
    },
  },
}

// ── Universal send patch ──────────────────────────────────────────────────────
// Intercepts every conn.sendMessage so ALL plugins get the footer + vcard quote
// automatically, with no changes needed in individual plugin files.
const FOOTER_TAG = '\n\n> 𝗭𝗬𝗡𝗘𝗫-𝗠𝗗 © 𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘';
const _BRANDED   = '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘';
// Preserve the real sendMessage across hot-reloads
if (!conn._origSendMessage) conn._origSendMessage = conn.sendMessage.bind(conn);
const _orig = conn._origSendMessage;
conn.sendMessage = async (jid, content, options = {}) => {
    // Only inject branding for messages in the active chat
    if (jid === m.chat) {
        content = { ...content };
        // Append footer to text messages
        if (typeof content.text === 'string' && !content.text.includes(_BRANDED)) {
            content.text += FOOTER_TAG;
        }
        // Append footer to media captions (image, video, document, etc.)
        if (typeof content.caption === 'string' && !content.caption.includes(_BRANDED)) {
            content.caption += FOOTER_TAG;
        }
        // Use fkontak as the quote when the caller has not set one
        if (!options.quoted) {
            options = { ...options, quoted: fkontak };
        }
    }
    return _orig(jid, content, options);
};
// ─────────────────────────────────────────────────────────────────────────────

let chats = global.db.data.chats[from]
               if (typeof chats !== 'object') global.db.data.chats[from] = {}
               if (chats) {
                   if (!('antilink' in chats)) chats.antilink = false
                  if (!('antilinkgc' in chats)) chats.antilinkgc = false
                           if (!('welcome' in chats)) chats.welcome = false
        if (!('goodbye' in chats)) chats.goodbye = false
        if (!('warn' in chats)) chats.warn = {}
        if (!('antitag' in chats)) chats.antitag = false
        if (!('antitagadmin' in chats)) chats.antitagadmin = false
        if (!('antipromote' in chats)) chats.antipromote = false
        if (!('antidemote' in chats)) chats.antidemote = false
        if (!('antibadword' in chats)) chats.antibadword = false
        if (!('badwords' in chats)) chats.badwords = []
        if (!('antiflood' in chats)) chats.antiflood = false
        if (!('antifloodMax' in chats)) chats.antifloodMax = 5
        if (!('antifloodTime' in chats)) chats.antifloodTime = 5
        if (!('antifloodAction' in chats)) chats.antifloodAction = 'warn'
        if (!('antifake' in chats)) chats.antifake = false
        if (!('antifakeCode' in chats)) chats.antifakeCode = ''
        if (!('antiviewonce' in chats)) chats.antiviewonce = false
        // New group feature defaults
        if (!('slowmode' in chats)) chats.slowmode = false
        if (!('slowmodeSec' in chats)) chats.slowmodeSec = 10
        if (!('slowmodeAction' in chats)) chats.slowmodeAction = 'delete'
        if (!('antiforward' in chats)) chats.antiforward = false
        if (!('antisticker' in chats)) chats.antisticker = false
        if (!('antiimg' in chats)) chats.antiimg = false
        if (!('antivideo' in chats)) chats.antivideo = false
        if (!('antiaudio' in chats)) chats.antiaudio = false
        if (!('antidoc' in chats)) chats.antidoc = false
        if (!('nokick' in chats)) chats.nokick = []
        if (!('antiraid' in chats)) chats.antiraid = false
        if (!('antiraidThreshold' in chats)) chats.antiraidThreshold = 10
        if (!('antiraidWindow' in chats)) chats.antiraidWindow = 60
        if (!('antiraidAction' in chats)) chats.antiraidAction = 'lock'
        if (!('memberlimit' in chats)) chats.memberlimit = 0
        if (!('autoaccept' in chats)) chats.autoaccept = false
        if (!('grouprules' in chats)) chats.grouprules = []
        if (!('warnLimit' in chats)) chats.warnLimit = 3
        if (!('mutedUsers' in chats)) chats.mutedUsers = {}
               } else global.db.data.chats[from] = {
                  antilinkgc: false,
                  antilink: false,
                  welcome: false,
                  goodbye: false,
                  warn: {},
                  warnLimit: 3,
                  antitag: false,
                  antitagadmin: false,
                  antipromote: false,
                  antidemote: false,
                  antibadword: false,
                  badwords: [],
                  antiflood: false,
                  antifloodMax: 5,
                  antifloodTime: 5,
                  antifloodAction: 'warn',
                  antifake: false,
                  antifakeCode: '',
                  antiviewonce: false,
                  slowmode: false,
                  slowmodeSec: 10,
                  slowmodeAction: 'delete',
                  antiforward: false,
                  antisticker: false,
                  antiimg: false,
                  antivideo: false,
                  antiaudio: false,
                  antidoc: false,
                  nokick: [],
                  antiraid: false,
                  antiraidThreshold: 10,
                  antiraidWindow: 60,
                  antiraidAction: 'lock',
                  memberlimit: 0,
                  autoaccept: false,
                  grouprules: [],
                  mutedUsers: {},
               }
    if (db.data.chats[m.chat].antilinkgc) {
            if (budy.match(`chat.whatsapp.com`)) {
               bvl = `\`\`\`「 GC Link Detected 」\`\`\`\n\nAdmin has sent a gc link, admin is free to send any link😇`
if (isAdmins) return m.reply(bvl)
if (m.key.fromMe) return m.reply(bvl)
if (isOwner) return m.reply(bvl)
               await conn.sendMessage(m.chat,
                            {
                                delete: {
                                    remoteJid: m.chat,
                                    fromMe: false,
                                    id: m.key.id,
                                    participant: m.key.participant
                                }
                            })
                        conn.sendMessage(from, {text:`\`\`\`「 GC Link Detected 」\`\`\`\n\n@${m.sender.split("@")[0]} has sent a link and successfully deleted`, contextInfo:{mentionedJid:[m.sender]}}, {quoted:m})
            }
        }
        if (db.data.chats[m.chat].antilink) {
            if (budy.match('http') && budy.match('https')) {
               bvl = `\`\`\`「 Link Detected 」\`\`\`\n\nAdmin has sent a link, admin is free to send any link😇`
if (isAdmins) return m.reply(bvl)
if (m.key.fromMe) return m.reply(bvl)
if (isOwner) return m.reply(bvl)
               await conn.sendMessage(m.chat,
                            {
                                delete: {
                                    remoteJid: m.chat,
                                    fromMe: false,
                                    id: m.key.id,
                                    participant: m.key.participant
                                }
                            })
                        conn.sendMessage(from, {text:`\`\`\`「 Link Detected 」\`\`\`\n\n@${m.sender.split("@")[0]} has sent a link and successfully deleted`, contextInfo:{mentionedJid:[m.sender]}}, {quoted:m})
            }
        }
        if (db.data.chats[m.chat].warn && db.data.chats[m.chat].warn[m.sender]) {
      const warnings = db.data.chats[m.chat].warn[m.sender]

      if (warnings >= (db.data.settings[botNumber]?.warnCount || 3)) {
        if (!isBotAdmins || isAdmins || isOwner) return

        await conn.sendMessage(m.chat, {
          delete: {
            remoteJid: m.chat,
            fromMe: false,
            id: m.key.id,
            participant: m.sender
          }
        })
      }
    }

    // Antitag enforcement — non-admins cannot mention/tag anyone
    if (m.isGroup && !isAdmins && !isOwner && !m.key.fromMe && db.data.chats[m.chat]?.antitag) {
        const msgType = getContentType(m.message);
        const mentions = m.message?.[msgType]?.contextInfo?.mentionedJid || [];
        if (mentions.length > 0) {
            await conn.sendMessage(m.chat, { delete: { remoteJid: m.chat, fromMe: false, id: m.key.id, participant: m.key.participant } }).catch(() => {});
            conn.sendMessage(from, { text: `⚠️ @${m.sender.split('@')[0]} tagging/mentioning members is not allowed here.`, contextInfo: { mentionedJid: [m.sender] } }, { quoted: m }).catch(() => {});
        }
    }

    // Antitagadmin enforcement — non-admins cannot tag/mention admins specifically
    if (m.isGroup && !isAdmins && !isOwner && !m.key.fromMe && db.data.chats[m.chat]?.antitagadmin) {
        const msgType = getContentType(m.message);
        const mentions = m.message?.[msgType]?.contextInfo?.mentionedJid || [];
        if (mentions.length > 0) {
            const taggedAdmin = mentions.some(jid => groupAdmins.includes(jid));
            if (taggedAdmin) {
                await conn.sendMessage(m.chat, { delete: { remoteJid: m.chat, fromMe: false, id: m.key.id, participant: m.key.participant } }).catch(() => {});
                conn.sendMessage(from, { text: `⚠️ @${m.sender.split('@')[0]} You are not allowed to tag admins here.`, contextInfo: { mentionedJid: [m.sender] } }, { quoted: m }).catch(() => {});
            }
        }
    }

    // Antibadword enforcement — delete messages containing banned words
    if (m.isGroup && !isAdmins && !isOwner && !m.key.fromMe && db.data.chats[m.chat]?.antibadword) {
        const badwords = db.data.chats[m.chat].badwords || [];
        if (badwords.length > 0 && budy) {
            const bodyLower = budy.toLowerCase();
            const found = badwords.find(w => bodyLower.includes(w.toLowerCase()));
            if (found) {
                await conn.sendMessage(m.chat, { delete: { remoteJid: m.chat, fromMe: false, id: m.key.id, participant: m.key.participant } }).catch(() => {});
                conn.sendMessage(from, { text: `🚫 @${m.sender.split('@')[0]} Bad word detected. Message deleted.`, contextInfo: { mentionedJid: [m.sender] } }, { quoted: m }).catch(() => {});
            }
        }
    }

    // Antiflood enforcement — limit message rate per sender
    if (m.isGroup && !isAdmins && !isOwner && !m.key.fromMe && db.data.chats[m.chat]?.antiflood) {
        const chat = db.data.chats[m.chat];
        const floodMax    = chat.antifloodMax    || 5;
        const floodTime   = (chat.antifloodTime  || 5) * 1000;
        const floodAction = chat.antifloodAction || 'warn';
        if (!global._floodMap) global._floodMap = new Map();
        const fkey = `${m.chat}:${m.sender}`;
        const now  = Date.now();
        const times = (global._floodMap.get(fkey) || []).filter(t => now - t < floodTime);
        times.push(now);
        global._floodMap.set(fkey, times);
        if (times.length >= floodMax) {
            global._floodMap.delete(fkey);
            if (floodAction === 'kick' && isBotAdmins) {
                await conn.groupParticipantsUpdate(m.chat, [m.sender], 'remove').catch(() => {});
                conn.sendMessage(from, { text: `🚫 @${m.sender.split('@')[0]} was kicked for flooding.`, contextInfo: { mentionedJid: [m.sender] } }, { quoted: m }).catch(() => {});
            } else {
                conn.sendMessage(from, { text: `⚠️ @${m.sender.split('@')[0]} Slow down! You are sending messages too fast.`, contextInfo: { mentionedJid: [m.sender] } }, { quoted: m }).catch(() => {});
            }
        }
    }

    // Slowmode enforcement — per-user cooldown (delete or warn early messages)
    if (m.isGroup && !isAdmins && !isOwner && !m.key.fromMe && db.data.chats[m.chat]?.slowmode) {
        const chat = db.data.chats[m.chat];
        const cooldownMs = (chat.slowmodeSec || 10) * 1000;
        const action = chat.slowmodeAction || 'delete';
        if (!global._slowmodeMap) global._slowmodeMap = new Map();
        const skey = `${m.chat}:${m.sender}`;
        const lastMsg = global._slowmodeMap.get(skey) || 0;
        const now = Date.now();
        if (now - lastMsg < cooldownMs) {
            if (action === 'delete') {
                await conn.sendMessage(m.chat, { delete: { remoteJid: m.chat, fromMe: false, id: m.key.id, participant: m.key.participant } }).catch(() => {});
            } else {
                const remaining = Math.ceil((cooldownMs - (now - lastMsg)) / 1000);
                conn.sendMessage(from, { text: `⏳ @${m.sender.split('@')[0].split(':')[0]} Slow down! Wait ${remaining}s before sending again.`, contextInfo: { mentionedJid: [m.sender] } }, { quoted: m }).catch(() => {});
            }
        } else {
            global._slowmodeMap.set(skey, now);
        }
    }

    // Anti-Media enforcement — delete forbidden message types from non-admins
    if (m.isGroup && !isAdmins && !isOwner && !m.key.fromMe) {
        const chat = db.data.chats[m.chat] || {};
        const msgType = getContentType(m.message || {});
        let blocked = false;
        let reason = '';
        // Anti-Forward
        if (chat.antiforward && m.message?.[msgType]?.contextInfo?.isForwarded) {
            blocked = true; reason = '📤 Forwarded messages are not allowed here.';
        }
        // Anti-Sticker
        if (!blocked && chat.antisticker && msgType === 'stickerMessage') {
            blocked = true; reason = '🎭 Stickers are not allowed here.';
        }
        // Anti-Image
        if (!blocked && chat.antiimg && msgType === 'imageMessage') {
            blocked = true; reason = '🖼️ Images are not allowed here.';
        }
        // Anti-Video
        if (!blocked && chat.antivideo && msgType === 'videoMessage') {
            blocked = true; reason = '🎬 Videos are not allowed here.';
        }
        // Anti-Audio
        if (!blocked && chat.antiaudio && (msgType === 'audioMessage' || msgType === 'pttMessage')) {
            blocked = true; reason = '🎵 Audio messages are not allowed here.';
        }
        // Anti-Document
        if (!blocked && chat.antidoc && msgType === 'documentMessage') {
            blocked = true; reason = '📄 Documents are not allowed here.';
        }
        if (blocked) {
            await conn.sendMessage(m.chat, { delete: { remoteJid: m.chat, fromMe: false, id: m.key.id, participant: m.key.participant } }).catch(() => {});
            conn.sendMessage(from, { text: `🛡️ @${m.sender.split('@')[0].split(':')[0]} ${reason}`, contextInfo: { mentionedJid: [m.sender] } }, { quoted: m }).catch(() => {});
        }
    }

    // Antiviewonce enforcement — auto-reveal view-once media in groups
    if (m.isGroup && !m.key.fromMe && db.data.chats[m.chat]?.antiviewonce) {
        const voImage = m.message?.viewOnceMessage?.message?.imageMessage ||
                        (m.message?.imageMessage?.viewOnce ? m.message.imageMessage : null);
        const voVideo = m.message?.viewOnceMessage?.message?.videoMessage ||
                        (m.message?.videoMessage?.viewOnce ? m.message.videoMessage : null);
        const voMedia = voImage || voVideo;
        if (voMedia) {
            try {
                const mediaType = voImage ? 'image' : 'video';
                const stream = await downloadContentFromMessage(voMedia, mediaType);
                let buf = Buffer.from([]);
                for await (const chunk of stream) buf = Buffer.concat([buf, chunk]);
                await conn.sendMessage(from, {
                    [mediaType]: buf,
                    caption: `👁️ *View-Once Revealed*\nFrom: @${m.sender.split('@')[0]}`,
                    contextInfo: { mentionedJid: [m.sender] }
                }, { quoted: m });
            } catch (_) {}
        }
    }

    // Stickcmd passive hook — detect registered stickers sent in chat and reply with name
    if (!m.key.fromMe && m.message?.stickerMessage) {
        try {
            const stickerStore = db.data.sticker || {};
            const rawSha = m.message.stickerMessage.fileSha256;
            if (rawSha) {
                const sha = Buffer.from(rawSha).toString('base64');
                const match = Object.entries(stickerStore).find(([, v]) => v.sha === sha);
                if (match) {
                    const [stkName] = match;
                    const pfx = (db.data.settings[botNumber]?.prefix) || (global.prefix) || '.';
                    conn.sendMessage(from, {
                        text: `🎭 *${stkName}* sticker detected!\nSend it anytime: *${pfx}sc ${stkName}*`,
                        contextInfo: { mentionedJid: [] }
                    }, { quoted: m }).catch(() => {});
                }
            }
        } catch (_) {}
    }

const setting = db.data.settings[botNumber]
        if (typeof setting !== 'object') db.data.settings[botNumber] = {}
            if (setting) {
//          if (!('anticall' in setting)) setting.anticall = false
                if (!isNumber(setting.status)) setting.status = 0
                if (!('autobio' in setting)) setting.autobio = false
            if (!('autoread' in setting)) setting.autoread = false
            if (!('online' in setting)) setting.online = true
            if (!('autoTyping' in setting)) setting.autoTyping = false
            if (!('autoRecord' in setting)) setting.autoRecord = false
//        if (!('goodbye' in setting)) chats.goodbye = setting.auto_leaveMsg
//        if (!('welcome' in setting)) chats.welcome = setting.auto_welcomeMsg
       if (!('onlygrub' in setting)) setting.onlygrub = false
        if (!('onlypc' in setting)) setting.onlypc = false
        if (!('isPublic' in setting)) setting.isPublic = true
          } else db.data.settings[botNumber] = {
          anticall: false,
                status: 0,
                stock:10,
                autobio: false,
                autoTyping: true,
                auto_ai_grup: false,
                goodbye: false,
                onlygrub: false,
            onlypc: false,
            online: false,
       welcome: true, 
                autoread: false,
                menuType: 'externalImage', //> buttonImage
                isPublic: true
            }



if (!m.key.fromMe && db.data.settings[botNumber].autoread){
const readkey = {
remoteJid: m.chat,
id: m.key.id, 
participant: m.isGroup ? m.key.participant : undefined 
}
await conn.readMessages([readkey]);
}
conn.sendPresenceUpdate('available', m.chat).catch(() => {})
if (db.data.settings[botNumber].autoTyping) {
if (m.message) {
conn.sendPresenceUpdate('composing', m.chat).catch(() => {})
}
}
if (db.data.settings[botNumber].autoRecord) {
if (m.message) {
conn.sendPresenceUpdate('recording', m.chat).catch(() => {})
}
}
// autobio is handled by a permanent setInterval in index.js (every 30s per connection)
    
    // Banned user check — block banned users from all commands
    if (!isOwner && command && db.data.users?.[sender]?.banned) {
        return m.reply(`🚫 You are banned from using this bot. Contact the owner to get unbanned.`)
    }

    // XP tracking — award XP for every non-bot message (command or not)
    if (!m.key.fromMe && !isBot && sender) {
        try {
            const { addXP } = require('./library/lib/userdb');
            const xpResult = addXP(sender);
            if (xpResult.leveledUp) {
                conn.sendMessage(from, {
                    text: `🎉 *Level Up!* @${sender.split('@')[0]} just reached *Level ${xpResult.newLevel}*! 🚀`,
                    mentions: [sender]
                }).catch(() => {});
            }
        } catch (_) {}
    }

    // Auto-responder — check group messages for keyword triggers
    if (m.isGroup && !m.key.fromMe && !isBot && budy && !isCmd) {
        try {
            const autoreplies = global.db.data.chats[from]?.autoreplies || {};
            const keys = Object.keys(autoreplies);
            if (keys.length > 0) {
                const msgLower = budy.toLowerCase().trim();
                for (const keyword of keys) {
                    if (msgLower.includes(keyword.toLowerCase())) {
                        await conn.sendMessage(from, { text: autoreplies[keyword] }, { quoted: m }).catch(() => {});
                        break;
                    }
                }
            }
        } catch (_) {}
    }
    
    if (!m.isGroup && !isOwner&& db.data.settings[botNumber].onlygrub ) {
                if (command){
            return m.reply(`Hello buddy! Because We Want to Reduce Spam, Please Use Bot in the Group Chat !\n\nIf you have issue please chat owner wa.me/${global.owner}`)
            }
        }
        // Private Only
        if (!isOwner&& db.data.settings[botNumber].onlypc && m.isGroup) {
                if (command){
                 return m.reply("Hello buddy! if you want to use this bot, please chat the bot in private chat")
             }
        }
    
    // Ignored bots/numbers filter — owner can block specific numbers from triggering commands
    const ignoredNums = db.data.settings[botNumber]?.ignoredBots || []
    if (isCmd && !isOwner && ignoredNums.includes(senderNumber)) return

    ///unavailable and online 
    if (!conn.public) {
            if (!isOwner && !m.key.fromMe) return
        }
        if (db.data.settings[botNumber].online) {
                if (command) {
        
conn.sendPresenceUpdate('unavailable', from).catch(() => {})
        }
        }
    
async function ephoto(url, texk) {
let form = new FormData 
let gT = await axios.get(url, {
  headers: {
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/105.0.0.0 Safari/537.36"
  }
})
let $ = cheerio.load(gT.data)
let text = texk
let token = $("input[name=token]").val()
let build_server = $("input[name=build_server]").val()
let build_server_id = $("input[name=build_server_id]").val()
form.append("text[]", text)
form.append("token", token)
form.append("build_server", build_server)
form.append("build_server_id", build_server_id)
let res = await axios({
  url: url,
  method: "POST",
  data: form,
  headers: {
    Accept: "*/*",
    "Accept-Language": "en-US,en;q=0.9",
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/105.0.0.0 Safari/537.36",
    cookie: gT.headers["set-cookie"]?.join("; "),
    
  }
})
let $$ = cheerio.load(res.data)
let json = JSON.parse($$("input[name=form_value_input]").val())
json["text[]"] = json.text
delete json.text
let { data } = await axios.post("https://en.ephoto360.com/effect/create-image", new URLSearchParams(json), {
  headers: {
    "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/105.0.0.0 Safari/537.36",
    cookie: gT.headers["set-cookie"].join("; ")
    }
})
return build_server + data.image
}
const lol = {
  key: {
    fromMe: false,
    participant: "13135550002@s.whatsapp.net",
    remoteJid: "status@broadcast"
  },
  message: {
    orderMessage: {
      orderId: "2009",
      thumbnailUrl: "https://files.catbox.moe/xwugjv.jpg",
      itemCount: "999999",
      status: "INQUIRY",
      surface: "CATALOG",
      Runtime : "${runtime(process.uptime())}",
      message: `Sender : @${m.sender.split('@')[0]}\n愛とは何か？ `,
      token: "AR6xBKbXZn0Xwmu76Ksyd7rnxI+Rx87HfinVlW4lwXa6JA=="
    }
  },
  contextInfo: {
    mentionedJid: ["13135550002@s.whatsapp.net"],
    forwardingScore: 999,
    isForwarded: true,
  }
}

      

    
const mdmodes = {
key: {
participant: `0@s.whatsapp.net`,
...(m.chat ? {
remoteJid: "13135559098@s.whatsapp.net"
} : {}),
id: `${Date.now()}-${Math.random().toString(36).slice(2)}`
},
message: {
requestPaymentMessage: {
currencyCodeIso4217: 'USD',
amount1000: 999,
requestFrom: '0@s.whatsapp.net',
noteMessage: {
extendedTextMessage: {
text: `Made by 𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘`
}
},
expiryTimestamp: 999999999,
amount: {
value: 91929291929,
offset: 1000,
currencyCode: 'INR'
}
}
},
status: 1,
  participant: "0@s.whatsapp.net"
}
const qtext = { key: {fromMe: false, participant: `6281519434797@s.whatsapp.net`, ...(m.chat ? { remoteJid: "status@broadcast"} : {}) },'message': {extendedTextMessage: {text: "𝙈𝙖𝙙𝙚 by zynex dev" }}}

////////////////Reply Message////////////////
const replypic = fs.readFileSync('./library/media/connect.jpg');
const quotedMessage = m.quoted?.message?.extendedTextMessage?.contextInfo?.quotedMessage || m.quoted?.message?.imageMessage || m.quoted?.message?.videoMessage;
async function trashreply(teks) {
conn.sendMessage(m.chat, {
text: teks,
contextInfo: {
forwardingScore: 9,
isForwarded: true,
forwardedNewsletterMessageInfo: {
newsletterJid: "120363322464215140@newsletter",
newsletterName: "𝗭𝗬𝗡𝗘𝗫-𝗠𝗗" 
}
}
}, {
quoted: qtext
})
}

// reply(), replymenu(), sendBtn() — no manual footer/quote needed;
// the conn.sendMessage patch above handles all of that automatically.
const reply = async (teks, mentionJids = null) => {
    try {
        await conn.sendMessage(m.chat, {
            text: teks,
            contextInfo: {
                mentionedJid: mentionJids || [sender],
                externalAdReply: {
                    title: "𝐋𝐎𝐑𝐃 𝐄𝐀𝐆𝐋𝐄",
                    body: "𝐙𝐘𝐍𝐄𝐗-𝐌𝐃",
                    thumbnailUrl: "https://files.catbox.moe/xwugjv.jpg",
                    sourceUrl: 'https://website.lordeagle.tech',
                    renderLargerThumbnail: false
                }
            }
        });
    } catch (e) {
        console.error('[REPLY ERROR]', e.message);
        try {
            await conn.sendMessage(m.chat, { text: teks });
        } catch (e2) {
            console.error('[REPLY FALLBACK ERROR]', e2.message);
        }
    }
}
const trashpic = fs.readFileSync('./library/media/porno.jpg');
async function replymenu(teks) {
    conn.sendMessage(m.chat, {
        image: trashpic,
        caption: teks,
        sourceUrl: 'https://github.com/lordeagle-tech/zynexv2',
        contextInfo: {
            forwardingScore: 9,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
                newsletterJid: "120363418618707597@newsletter",
                newsletterName: "𝗭𝗬𝗡𝗘𝗫-𝗠𝗗"
            }
        }
    });
}
async function sendBtn(title, body, btns, footer) {
    try {
        return await sendButtons(conn, m.chat, {
            title: title || '',
            text: body,
            footer: footer || `${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'} | ${global.ownername || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘'}`,
            aimode: !m.isGroup,
            buttons: btns,
        });
    } catch (e) {
        const fallbackText = (title ? `*${title}*\n\n` : '') + body + (footer ? `\n\n_${footer}_` : '');
        return conn.sendMessage(m.chat, { text: fallbackText });
    }
}
 //////////React message///////////////
    const reaction = async (jidss, emoji) => {
    conn.sendMessage(jidss, {
        react: { text: emoji,
                key: m.key 
               } 
            }
        );
    };
 /////////function set presence/////
                  /* if (global.autoRecording) {
        conn.sendPresenceUpdate('recording', from)
        }      
      if (global.autoTyping) {
        conn.sendPresenceUpdate('composing', from)
        }
        if (global.autorecordtype) {
        let trashrecord = ['recording','composing']
        let xeonrecordinfinal = trashrecord[Math.floor(Math.random() * trashrecord.length)]
        conn.sendPresenceUpdate(xeonrecordinfinal, from)

        }*/
if (m.isGroup) {
    if (body.includes(`@254104245659`)) {
        reaction(m.chat, "❓")
    }
 }
    async function loading () {
var menuload = [
"《 █▒▒▒▒▒▒▒▒▒▒▒》10%",
"《 ████▒▒▒▒▒▒▒▒》30%",
"《 ███████▒▒▒▒▒》50%",
"《 ██████████▒▒》80%",
"《 ████████████》100%",
" 𝗭𝗬𝗡𝗘𝗫-𝗠𝗗 system..."
]
let { key } = await conn.sendMessage(from, {text: 'ʟᴏᴀᴅɪɴɢ...'})

for (let i = 0; i < menuload.length; i++) {
await reply( menuload[i],{edit:key })
}
}
    
///////////////Similarity///////////////////////
function getCaseNames() {
  try {
    const data = fs.readFileSync('./eagle.js', 'utf8');
    const casePattern = /case\s+'([^']+)'/g;
    const matches = data.match(casePattern);

    if (matches) {
      return matches.map(match => match.replace(/case\s+'([^']+)'/, '$1'));
    } else {
      return [];
    }
  } catch (error) {
    console.error('error occurred:', error);
    throw error;
  }
}

/////////////fetch commands///////////////
let totalfeature= () =>{
var mytext = fs.readFileSync("./eagle.js").toString()
var numUpper = (mytext.match(/case '/g) || []).length;
return numUpper
        }
////////////tag owner reaction//////////////
if (m.isGroup) {
    if (body.includes(`@${owner}`)) {
        reaction(m.chat, "❌")
    }
 }
/////////////test bot no prefix///////////////
if ((budy.match) && ["bot",].includes(budy) && !isCmd) {
reply(`bot is always online ✅`)
}       
///////////example///////////////////////////
const example = (teks) => {
return `\n *invalid format!*\n`
}
/////////////plugins commands/////////////
const pluginsLoader = async (directory) => {
let plugins = []
const folders = fs.readdirSync(directory)
folders.forEach(file => {
const filePath = path.join(directory, file)
if (filePath.endsWith(".js")) {
try {
const resolvedPath = require.resolve(filePath);
if (require.cache[resolvedPath]) {
delete require.cache[resolvedPath]
}
const plugin = require(filePath)
plugins.push(plugin)
} catch (error) {
console.log(`Error loading plugin at ${filePath}:`, error)
}}
})
return plugins
}
//========= [ COMMANDS PLUGINS ] =================================================
let pluginsDisable = true
const plugins = await pluginsLoader(path.resolve(__dirname, "eagle"))
const eagledex = { isOwner, isGroupOwner, isMainOwner, isBot, reply,replymenu,sendBtn,command,isCmd, text, botNumber, prefix, reply,fetchJson,example, totalfeature,conn,m,q,mime,sleep,fkontak,addPremiumUser, args,delPremiumUser,isPremium,trashpic,sleep,isAdmins,groupAdmins,isBotAdmins,quoted,from,chatFrom:from,groupMetadata,downloadAndSaveMediaMessage,loading,quotedMessage,sender,senderNumber,downloadContentFromMessage,pushname,participants,generateWAMessageFromContent,proto,mess,msgR,ephoto,db:global.db,setting,budy}
for (let plugin of plugins) {
if (plugin.command.find(e => e == command.toLowerCase())) {
pluginsDisable = false
if (typeof plugin !== "function") return
// Item 5: Global flood guard — blocks users sending too many commands too fast
if (!isMainOwner) {
  const floodWait = isFlooding(sender)
  if (floodWait) {
    await reply(`🚫 *Spam detected!* You've been temporarily blocked for *${floodWait}s*.\nPlease slow down.`)
    return
  }
}
// Per-command rate limit (skip for owner)
if (!isMainOwner) {
  const wait = isRateLimited(sender, command, null, isPremium)
  if (wait) {
    const premiumHint = !isPremium ? ` _(Premium users get shorter cooldowns)_` : '';
    await reply(`⏳ Slow down! Please wait *${wait}s* before using *${prefix}${command}* again.${premiumHint}`)
    return
  }
}
await plugin(m, eagledex)
}
}
if (!pluginsDisable) return
// ======= Owner Eval / Shell (owner only) =======
if (budy.startsWith('=>')) {
if (!isMainOwner) return
function Return(sul) {
sat = JSON.stringify(sul, null, 2)
bang = util.format(sat)
if (sat == undefined) {
bang = util.format(sul)
}
return reply(bang)
}
try {
reply(util.format(eval(`(async () => { return ${budy.slice(3)} })()`)))
} catch (e) {
reply(String(e))
}
}

if (budy.startsWith('>')) {
if (!isMainOwner) return
let kode = budy.trim().split(/ +/)[0]
let teks
try {
teks = await eval(`(async () => { ${kode == '>>' ? 'return' : ''} ${q}})()`)
} catch (e) {
teks = e
} finally {
await reply(require('util').format(teks))
}
}

if (budy.startsWith('$')) {
if (!isMainOwner) return
exec(budy.slice(2), (err, stdout) => {
if (err) return reply(`${err}`)
if (stdout) return reply(stdout)
})
}

} catch (err) {
  const errStack = err.stack || err.message || String(err);
  const timestamp = new Date().toISOString();
  const _cmd    = typeof command !== 'undefined' ? command : '';
  const _prefix = typeof prefix  !== 'undefined' ? prefix  : '.';
  const _sender = typeof sender  !== 'undefined' ? sender  : 'unknown';
  const _from   = typeof from    !== 'undefined' ? from    : 'unknown';
  const cmdCtx  = _cmd ? `${_prefix}${_cmd}` : '(no command)';
  const chatCtx = m?.isGroup ? `Group: ${m?.chat || _from}` : `DM: ${_from}`;

  console.error('╔══════ ERROR REPORT ══════╗');
  console.error(`║ Time:    ${timestamp}`);
  console.error(`║ Command: ${cmdCtx}`);
  console.error(`║ Sender:  ${_sender}`);
  console.error(`║ Chat:    ${chatCtx}`);
  console.error('║ Stack:');
  console.error(errStack);
  console.error('╚══════════════════════════╝');

  try {
    const ownerJid = `${global.owner[0].replace(/[^0-9]/g, '')}@s.whatsapp.net`;
    const errMsg =
      `⚠️ *BOT ERROR*\n\n` +
      `🕐 *Time:* ${timestamp}\n` +
      `💬 *Command:* ${cmdCtx}\n` +
      `👤 *Sender:* ${_sender.split('@')[0]}\n` +
      `📍 *Chat:* ${chatCtx}\n` +
      `❌ *Error:* ${err.message || 'Unknown error'}\n\n` +
      `📂 *Stack:*\n\`\`\`${errStack.slice(0, 800)}\`\`\``;
    await conn.sendMessage(ownerJid, {
      text: errMsg,
      contextInfo: { forwardingScore: 9999999, isForwarded: true }
    }, { quoted: m }).catch(() => {});
  } catch (_) {}
}
}
//━━━━━━━━━━━━━━━━━━━━━━━━//
// File Update
let file = require.resolve(__filename)
fs.watchFile(file, () => {
fs.unwatchFile(file)
console.log(`Update File 📁 : ${__filename}`)
delete require.cache[file]
require(file)
})
