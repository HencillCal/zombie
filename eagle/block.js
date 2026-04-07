const { S } = require('../library/lib/style');

let eagleplug = async (m, { isOwner, text, conn, reply }) => {
    if (!isOwner) return reply(S('⛔ Access Denied', ['*Reason:* Owner only command.']));
    if (!m.quoted && !m.mentionedJid?.[0] && !text) return reply(S('🔒 Block User', ['*Usage:* .block @tag or reply to a message']));
    let users = m.mentionedJid?.[0] ? m.mentionedJid[0] : m.quoted ? m.quoted.sender : text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
    if (users == '254756182478@s.whatsapp.net') return reply(S('⛔ Cannot Block', ['*Reason:* Cannot block my Owner! 😡']));
    if (users == conn.decodeJid(conn.user.id)) return reply(S('⛔ Cannot Block', ['*Reason:* Cannot block myself! 😡']));
    await conn.updateBlockStatus(users, 'block');
    return reply(S('🔒 User Blocked', [
        `*User:* +${users.split('@')[0]}`,
        `*Status:* ✅ Blocked successfully`,
    ]));
};

eagleplug.help = ['restrict'];
eagleplug.tags = ['ban'];
eagleplug.command = ['block'];
module.exports = eagleplug;
