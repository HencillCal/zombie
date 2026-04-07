const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, text, isOwner, isGroupOwner }) => {
    if (!m.isGroup) return reply(global.mess?.group || '❌ Group only.');
    if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
    const target = m.mentionedJid?.[0] || (m.quoted ? m.quoted.sender : null) || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
    if (!target) return reply(S('👑 Demote', ['*Usage:* .demote @user or reply to a message']));
    try {
        await conn.groupParticipantsUpdate(m.chat, [target], 'demote');
        return reply(S('✅ Demoted', [`*User:* @${target.split('@')[0]}`, '*Action:* Removed admin status']));
    } catch (e) {
        return reply(S('⚠️ Demote Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['demote'];
eagleplug.tags = ['group'];
eagleplug.command = ['demote', 'dismiss'];
module.exports = eagleplug;
