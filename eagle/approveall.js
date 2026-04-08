let eagleplug = async (m, { conn, command, reply, isOwner, isAdmins }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    try {
        const responseList = await conn.groupRequestParticipantsList(m.chat);

        if (!responseList || responseList.length === 0) {
            return reply('📭 No pending join requests at the moment.');
        }

        if (command === 'approveall') {
            for (const p of responseList) {
                await conn.groupRequestParticipantsUpdate(m.chat, [p.jid], 'approve');
            }
            reply(`✅ *Approved ${responseList.length} join request(s) successfully!*`);
        } else if (command === 'rejectall') {
            for (const p of responseList) {
                await conn.groupRequestParticipantsUpdate(m.chat, [p.jid], 'reject');
            }
            reply(`❌ *Rejected ${responseList.length} join request(s) successfully!*`);
        }
    } catch (e) {
        reply('❌ Error: ' + e.message);
    }
};

eagleplug.command = ['approveall', 'rejectall'];
eagleplug.tags = ['group'];
eagleplug.help = ['approveall', 'rejectall'];

module.exports = eagleplug;
