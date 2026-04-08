const axios = require('axios');
let eagleplug = async (m, { text,conn,participants,isAdmins,isOwner,reply }) => {
if (!m.isGroup) return reply(global.mess.OnlyGrup)
if (!isAdmins && !isOwner) return reply("this feature is only for group admins or owners")
const responseList = await conn.groupRequestParticipantsList(m.chat);

if (responseList.length === 0) return reply("no pending requests detected");

for (const participan of responseList) {
    const response = await conn.groupRequestParticipantsUpdate(
        m.chat, 
        [participan.jid], // Approve/reject each participant individually
        "reject" // or "reject"
    );
    console.log(response);
}
reply("pending requests have been rejected!");

} ;

eagleplug.help = ['reject']
eagleplug.tags = ['reject']
eagleplug.command = ['reject']


module.exports = eagleplug;
