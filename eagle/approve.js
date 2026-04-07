const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, conn, isAdmins }) => {
    if (!m.isGroup) return reply(S('⚠️ Group Only', ['*Reason:* This command only works in groups.']));
    if (!isAdmins) return reply(S('⛔ Admins Only', ['*Reason:* You must be an admin to use this.']));
    const responseList = await conn.groupRequestParticipantsList(m.chat);
    if (!responseList || responseList.length === 0) return reply(S('⚠️ No Requests', ['*Status:* No pending join requests found.']));
    for (const participan of responseList) {
        await conn.groupRequestParticipantsUpdate(m.chat, [participan.jid], 'approve');
    }
    return reply(S('✅ Requests Approved', [
        `*Approved:* ${responseList.length} pending request(s)`,
        `*Status:* All join requests approved successfully`,
    ]));
};

eagleplug.help = ['approve'];
eagleplug.tags = ['approve-all'];
eagleplug.command = ['approve'];
module.exports = eagleplug;
