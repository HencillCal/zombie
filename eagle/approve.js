const axios = require('axios');
let eagleplug = async (m, { reply, text, conn, isAdmins, isOwner }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup)
    if (!isAdmins && !isOwner) return reply("this feature is only for group admins or owners")

    const responseList = await conn.groupRequestParticipantsList(m.chat);

    if (responseList.length === 0) return reply("no pending requests detected at the moment!");

    for (const participan of responseList) {
        const response = await conn.groupRequestParticipantsUpdate(
            m.chat,
            [participan.jid], // Approve/reject each participant individually
            "approve" // or "reject"
        );
        console.log(response);
    }
    reply("𝐙𝐘𝐍𝐄𝐗 BOT has approved all pending requests✅");

};

eagleplug.help = ['approve']
eagleplug.tags = ['approve-all']
eagleplug.command = ['approve']


module.exports = eagleplug;
