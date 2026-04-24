const axios = require('axios');

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  GET DP — .dp
//  Get profile picture of a person or group
//  Available to all users (not owner-only)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
let eagleplug = async (m, { conn, q, reply }) => {
    let target;
    let isGroup = false;

    // Priority 1: @mention
    if (m.mentionedJid && m.mentionedJid.length > 0) {
        target = m.mentionedJid[0];

    // Priority 2: quoted message sender
    } else if (m.quoted && m.quoted.sender) {
        target = m.quoted.sender;

    // Priority 3: text input — number OR group link / group id
    } else if (q) {
        const cleaned = q.trim();

        // Detect group JID (ends with @g.us or is a group ID like 120xxxxxx@g.us)
        if (cleaned.endsWith('@g.us')) {
            target = cleaned;
            isGroup = true;
        } else if (/^\d{10,}$/.test(cleaned.replace(/[^0-9]/g, ''))) {
            // Plain phone number
            target = cleaned.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
        } else if (cleaned === 'group' || cleaned === 'gc') {
            // Get current group's DP
            if (!m.isGroup) return reply('⚠️ This command must be used in a group when using "group".');
            target = m.chat;
            isGroup = true;
        } else {
            return reply(
                '📷 *Get Profile Picture Usage:*\n\n' +
                '• `.dp @mention` — tag a person\n' +
                '• `.dp 254700xxx` — by phone number\n' +
                '• `.dp group` — current group photo\n' +
                '• Quote a message then type `.dp`'
            );
        }

    // Priority 4: no input — show sender's own DP
    } else {
        target = m.sender;
    }

    try {
        const label = isGroup ? 'group' : `+${target.split('@')[0]}`;
        const ppUrl = await conn.profilePictureUrl(target, 'image').catch(() => null);

        if (!ppUrl) {
            return reply(`🙈 No profile picture found for *${label}*.\n_(It may be hidden or not set.)_`);
        }

        await conn.sendMessage(m.chat, {
            image: { url: ppUrl },
            caption: `📷 *Profile Picture*\n\n👤 ${label}\n🔗 _Tap & hold to save_`,
        }, { quoted: m });

    } catch (err) {
        console.error('[DP]', err);
        reply(`❌ Failed to get profile picture: ${err.message}`);
    }
};

eagleplug.command = ['dp', 'getdp', 'getpp', 'pfp'];
eagleplug.tags = ['tools'];
eagleplug.help = ['dp @mention | number | group'];

module.exports = eagleplug;
