const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, isAdmins, reply }) => {
    if (!m.isGroup) return reply(S('⚠️ Group Only', ['*Reason:* This command only works in groups.']));
    if (!isAdmins) return reply(S('⛔ Admins Only', ['*Reason:* You must be an admin to use this.']));
    const responseList = await conn.groupRequestParticipantsList(m.chat);
    if (!responseList || responseList.length === 0) return reply(S('⚠️ No Requests', ['*Status:* No pending join requests found.']));
    for (const participan of responseList) {
        await conn.groupRequestParticipantsUpdate(m.chat, [participan.jid], 'reject');
    }
    return reply(S('❌ Requests Rejected', [
        `*Rejected:* ${responseList.length} pending request(s)`,
        `*Status:* All join requests rejected`,
    ]));
};

eagleplug.help = ['reject'];
eagleplug.tags = ['reject'];
eagleplug.command = ['reject'];
module.exports = eagleplug;
