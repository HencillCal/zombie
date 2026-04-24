let eagleplug = async (m, { conn, text, reply, isOwner }) => {
    if (!isOwner) return reply(global.mess.owner);

    let target = null;

    if (m.mentionedJid && m.mentionedJid[0]) {
        target = m.mentionedJid[0];
    } else if (m.quoted && m.quoted.sender) {
        target = m.quoted.sender;
    } else if (text && text.replace(/[^0-9]/g, '').length > 5) {
        target = text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
    } else if (!m.isGroup && m.chat && m.chat.endsWith('@s.whatsapp.net')) {
        target = m.chat;
    }

    if (!target) {
        return reply(
            `*Usage:*\n` +
            `• *.unblock* @tag — tag someone\n` +
            `• *.unblock* (reply to their message)\n` +
            `• *.unblock* 254712345678 — type their number\n` +
            `• *.unblock* (in their DM with no argument)`
        );
    }

    try {
        await conn.updateBlockStatus(target, 'unblock');
        reply(`✅ *+${target.split('@')[0]}* has been *unblocked* successfully.`);
    } catch (e) {
        reply(`❌ Failed to unblock: ${e.message}`);
    }
};

eagleplug.command = ['unblock'];
eagleplug.tags = ['owner'];
eagleplug.help = ['unblock <number/@tag or reply>'];

module.exports = eagleplug;
