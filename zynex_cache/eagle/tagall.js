let eagleplug = async (m, { conn, args, reply, isOwner, isAdmins, participants }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    let text = args.join(' ') || 'No message';
    let mentions = participants.map(p => p.id);

    let msg = `*👥 Tag All Members*\n━━━━━━━━━━━━━━━━━━━━━\n\n📢 ${text}\n\n`;
    for (let p of participants) {
        msg += `• @${p.id.split('@')[0]}\n`;
    }
    msg += `\n━━━━━━━━━━━━━━━━━━━━━\n👤 *Total:* ${participants.length} members`;

    await conn.sendMessage(m.chat, { text: msg, mentions }, { quoted: m });
};

eagleplug.command = ['tagall', 'mentionall', 'tag'];
eagleplug.tags = ['group'];
eagleplug.help = ['tagall <message>'];

module.exports = eagleplug;
