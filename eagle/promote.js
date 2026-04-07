const { S } = require('../library/lib/style');

let eagleplug = async (m, { isOwner, text, conn, reply, isAdmins, prefix, command }) => {
    if (!m.isGroup) return reply(S('⚠️ Group Only', ['*Reason:* This command only works in groups.']));
    if (!isOwner && !isAdmins) return reply(S('⛔ Admins Only', ['*Reason:* You must be an admin to use this.']));
    if (!m.mentionedJid?.[0] && !m.quoted && !text) return reply(S('⬇️ Demote Admin', [`*Usage:* ${prefix}${command} @tag or reply`]));
    let users = m.mentionedJid?.[0]
        ? m.mentionedJid[0]
        : m.quoted
        ? m.quoted.sender
        : text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
    await conn.groupParticipantsUpdate(m.chat, [users], 'demote')
        .then(() => reply(S('✅ Admin Demoted', [
            `*User:* +${users.split('@')[0]}`,
            `*Status:* Admin privileges removed`,
        ])))
        .catch(() => reply(S('⚠️ Demote Failed', ['*Reason:* Could not demote this member.'])));
};

eagleplug.help = ['dismiss'];
eagleplug.tags = ['demote'];
eagleplug.command = ['demote'];
module.exports = eagleplug;
