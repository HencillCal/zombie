const { S } = require('../library/lib/style');

let eagleplug = async (m, { command, prefix, isAdmins, isOwner, reply, text, conn }) => {
    if (!m.isGroup) return reply(S('⚠️ Group Only', ['*Reason:* This command only works in groups.']));
    if (!isAdmins && !isOwner) return reply(S('⛔ Admins Only', ['*Reason:* You must be an admin to use this.']));
    if (!text && !m.quoted) return reply(S('👥 Add Member', [
        `*Usage:* ${prefix}${command} 254xxx`,
        `*Or:* Reply to a message`,
    ]));
    const numbersOnly = text ? text.replace(/\D/g, '') + '@s.whatsapp.net' : m.quoted?.sender;
    try {
        const res = await conn.groupParticipantsUpdate(m.chat, [numbersOnly], 'add');
        for (let i of res) {
            let invv = await conn.groupInviteCode(m.chat);
            if (i.status == 408) return reply(S('⚠️ Already in Group', [`*User:* +${numbersOnly.split('@')[0]}`, `*Status:* User already in this group`]));
            if (i.status == 401) return reply(S('⚠️ Bot Blocked', [`*User:* +${numbersOnly.split('@')[0]}`, `*Status:* User has blocked the bot`]));
            if (i.status == 409) return reply(S('⚠️ Recently Left', [`*User:* +${numbersOnly.split('@')[0]}`, `*Status:* User left the group recently`]));
            if (i.status == 500) return reply(S('⚠️ Invalid', ['*Status:* Invalid number, try again later']));
            if (i.status == 403) {
                await conn.sendMessage(m.chat, {
                    text: `@${numbersOnly.split('@')[0]} — Account is private. An invitation will be sent.`,
                    mentions: [numbersOnly]
                }, { quoted: m });
                await conn.sendMessage(numbersOnly, {
                    text: `https://chat.whatsapp.com/${invv}\n\n_You've been invited to join a group._\n_Admin: wa.me/${m.sender}_`,
                    detectLink: true
                }).catch(() => reply(S('⚠️ Invite Failed', ['*Reason:* Could not send invitation.'])));
            } else {
                reply(S('✅ Member Added', [
                    `*User:* +${numbersOnly.split('@')[0]}`,
                    `*Status:* Added successfully`,
                ]));
            }
        }
    } catch (e) {
        reply(S('⚠️ Add Failed', [`*Reason:* ${e.message || 'Could not add user'}`]));
    }
};

eagleplug.help = ['add'];
eagleplug.tags = ['add'];
eagleplug.command = ['add'];
module.exports = eagleplug;
