/**
 * Plugin to fetch information about a group.
 */
let eagleplug = async (m, { conn, args, reply, isOwner }) => {
    try {
        let text = "";
        let inviteCode = "";

        if (args[0] && args[0].includes("chat.whatsapp.com/")) {
            inviteCode = args[0].split("chat.whatsapp.com/")[1];
        }

        if (inviteCode) {
            // Fetch info via invite link
            const info = await conn.groupGetInviteInfo(inviteCode);
            text = `╭─⊷ 𝐆𝐑𝐎𝐔𝐏 𝐈𝐍𝐅𝐎 ⊶
│ ▢ *Name:* ${info.subject}
│ ▢ *ID:* ${info.id}
│ ▢ *Owner:* ${info.owner || "Unknown"}
│ ▢ *Created:* ${info.creation ? new Date(info.creation * 1000).toLocaleString() : "Unknown"}
│ ▢ *Size:* ${info.size} participants
│ ▢ *Description:* ${info.desc || "No description"}
╰────────────`;
        } else if (m.isGroup) {
            // Fetch info of the current group
            const metadata = await conn.groupMetadata(m.chat);
            const participants = metadata.participants;
            const admins = participants.filter(p => p.admin).length;
            
            text = `╭─⊷ 𝐆𝐑𝐎𝐔𝐏 𝐈𝐍𝐅𝐎 ⊶
│ ▢ *Name:* ${metadata.subject}
│ ▢ *ID:* ${metadata.id}
│ ▢ *Owner:* ${metadata.owner || metadata.id.split('-')[0] + "@s.whatsapp.net"}
│ ▢ *Created:* ${new Date(metadata.creation * 1000).toLocaleString()}
│ ▢ *Participants:* ${participants.length}
│ ▢ *Admins:* ${admins}
│ ▢ *Description:* ${metadata.desc || "No description"}
╰────────────`;
        } else {
            return reply("Please use this command in a group or provide a WhatsApp group invite link.");
        }

        reply(text);
    } catch (e) {
        reply(`Error fetching group info: ${e.message}`);
    }
};

eagleplug.command = ["groupinfo", "inspect", "infogc"];
eagleplug.tags = ["group"];
eagleplug.help = ["groupinfo [link]"];

module.exports = eagleplug;
