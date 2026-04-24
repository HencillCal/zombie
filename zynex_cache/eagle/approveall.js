let eagleplug = async (m, { conn, command, reply, isOwner, isAdmins }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    let responseList;
    try {
        responseList = await conn.groupRequestParticipantsList(m.chat);
    } catch (e) {
        if (e.message === 'forbidden') {
            return reply("❌ *Cannot access join requests.*\n\nMake sure:\n• The group has *Approval required* to join enabled\n• The bot is a group *admin*");
        }
        return reply(`❌ Error: ${e.message}`);
    }

    if (!responseList || responseList.length === 0) {
        return reply('📭 No pending join requests at the moment.');
    }

    let count = 0;
    const action = command === 'approveall' ? 'approve' : 'reject';
    for (const p of responseList) {
        try {
            await conn.groupRequestParticipantsUpdate(m.chat, [p.jid], action);
            count++;
        } catch (e) {
            console.error(`[${command}] Failed to ${action} ${p.jid}:`, e.message);
        }
    }

    if (command === 'approveall') {
        reply(`✅ *Approved ${count}/${responseList.length} join request(s) successfully!*`);
    } else {
        reply(`❌ *Rejected ${count}/${responseList.length} join request(s) successfully!*`);
    }
};

eagleplug.command = ['approveall', 'rejectall'];
eagleplug.tags = ['group'];
eagleplug.help = ['approveall', 'rejectall'];

module.exports = eagleplug;
