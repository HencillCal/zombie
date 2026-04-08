// ─────────────────────────────────────────────────────────────
// 1. Someone tags the owner in a group  →  owner's bot replies
// 2. Owner sends a message in a group   →  all sub-bots react 👑
//                                          (owner's own bot stays silent)
// ─────────────────────────────────────────────────────────────

const OWNER_NAME = 'Lord Eagle';

const REPLIES = [
    `👑 *${OWNER_NAME}* is the owner of this bot.\n_They may not be available right now, but this bot is always here to help!_`,
    `🦅 You just tagged *${OWNER_NAME}* — the creator and owner of *ZYNEX-MD*.\n_He'll see your message when he's around._`,
    `⚡ *${OWNER_NAME}* is the master behind *ZYNEX-MD*.\n_If it's urgent, reach them directly._`,
    `👑 That's *${OWNER_NAME}* you tagged — the one and only owner of this bot.\n_They're not a regular user, they run the show!_`,
    `🔥 *${OWNER_NAME}* owns and manages this bot.\n_Your tag has been noted — they'll respond when available._`,
];

let eagleplug = async (m, {}) => {};

eagleplug.before = async (m, { conn, sessionOwnerNum, from }) => {
    try {
        if (!m.isGroup) return;

        const ownerJid = (global.primaryOwner
            ? global.primaryOwner.replace(/[^0-9]/g, '')
            : '254717459770') + '@s.whatsapp.net';

        // ── Feature 1: someone tagged the owner ──────────────────────
        // Only the owner's own bot replies (no session owner = primary bot)
        if (!sessionOwnerNum) {
            const mentions = m.mentionedJid || [];
            if (mentions.includes(ownerJid) && m.sender !== ownerJid) {
                const senderNum = m.sender.split('@')[0];
                const reply     = REPLIES[Math.floor(Math.random() * REPLIES.length)];
                await conn.sendMessage(from, {
                    text: `@${senderNum}\n\n${reply}`,
                    contextInfo: { mentionedJid: [m.sender] },
                }, { quoted: m });
            }
        }

        // ── Feature 2: owner sent a message — sub-bots react 👑 ──────
        // Only sub-bot sessions react (sessionOwnerNum is set = rented bot)
        if (sessionOwnerNum && m.sender === ownerJid) {
            await conn.sendMessage(from, {
                react: { text: '👑', key: m.key },
            });
        }

    } catch (e) {
        // Silently ignore — passive listener
    }
};

eagleplug.command = [];
eagleplug.tags    = ['owner'];
eagleplug.help    = [];

module.exports = eagleplug;
