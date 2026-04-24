const axios = require('axios');
let eagleplug = async (m, { reply, text, conn, isAdmins, isOwner }) => {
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

    let approved = 0;
    for (const participan of responseList) {
        try {
            await conn.groupRequestParticipantsUpdate(m.chat, [participan.jid], "approve");
            approved++;
        } catch (e) {
            console.error(`[approve] Failed to approve ${participan.jid}:`, e.message);
        }
    }
    reply(`✅ *ZYNEX BOT* approved *${approved}/${responseList.length}* pending request(s).`);
};

eagleplug.help = ['approve']
eagleplug.tags = ['approve-all']
eagleplug.command = ['approve']

module.exports = eagleplug;
