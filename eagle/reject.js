let eagleplug = async (m, { text, conn, participants, isAdmins, isOwner, reply }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup)
    if (!isAdmins && !isOwner) return reply("This feature is only for group admins or owners.")

    let responseList;
    try {
        responseList = await conn.groupRequestParticipantsList(m.chat);
    } catch (e) {
        if (e.message === 'forbidden') {
            return reply("❌ *Cannot access join requests.*\n\nMake sure:\n• The group has *Approval required* to join enabled\n• The bot is a group *admin*");
        }
        return reply(`❌ Error fetching join requests: ${e.message}`);
    }

    if (!responseList || responseList.length === 0) return reply("✅ No pending join requests at the moment.");

    let rejected = 0;
    for (const participan of responseList) {
        try {
            await conn.groupRequestParticipantsUpdate(m.chat, [participan.jid], "reject");
            rejected++;
        } catch (e) {
            console.error(`[reject] Failed to reject ${participan.jid}:`, e.message);
        }
    }
    reply(`✅ *ZYNEX BOT* rejected *${rejected}/${responseList.length}* pending request(s).`);
};

eagleplug.help = ['reject']
eagleplug.tags = ['reject']
eagleplug.command = ['reject']

module.exports = eagleplug;
