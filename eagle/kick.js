const { S } = require('../library/lib/style');

let eagleplug = async (m, { isOwner, text, conn, reply, isAdmins, prefix, command }) => {
    if (!m.isGroup) return reply(S('⚠️ Group Only', ['*Reason:* This command only works in groups.']));
    if (!isOwner && !isAdmins) return reply(S('⛔ Admins Only', ['*Reason:* You must be an admin to use this.']));
    if (!m.quoted && !m.mentionedJid?.[0] && !text) return reply(S('🥾 Remove Member', [`*Usage:* ${prefix}${command} @tag or reply`]));
    let users = m.mentionedJid?.[0]
        ? m.mentionedJid[0]
        : m.quoted
        ? m.quoted.sender
        : text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
    if ((global.owner || []).includes(users.replace('@s.whatsapp.net', ''))) {
        return reply(S('⛔ Cannot Kick', ['*Reason:* Cannot remove the owner from the group!']));
    }
    try {
        await conn.groupParticipantsUpdate(m.chat, [users], 'remove');
        return reply(S('✅ Member Removed', [
            `*User:* +${users.split('@')[0]}`,
            `*Status:* Removed from the group`,
        ]));
    } catch (err) {
        return reply(S('⚠️ Kick Failed', [`*Reason:* ${err.message || 'Could not remove user'}`]));
    }
};

eagleplug.help = ['kick'];
eagleplug.tags = ['kick'];
eagleplug.command = ['kick', 'remove'];
module.exports = eagleplug;
