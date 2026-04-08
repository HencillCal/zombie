let eagleplug = async (m, { conn, text, reply, isOwner, isAdmins, groupAdmins }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    let admins = groupAdmins;
    if (!admins || !admins.length) return reply('❌ No admins found in this group.');

    let msg = `👑 *Group Admins*\n━━━━━━━━━━━━━━━━━━━━\n\n`;
    if (text) msg = `📢 *${text}*\n\n`;

    let mentions = [];
    for (let admin of admins) {
        let id = typeof admin === 'string' ? admin : admin.id;
        mentions.push(id);
        msg += `• @${id.split('@')[0]}\n`;
    }

    msg += `\n━━━━━━━━━━━━━━━━━━━━\n👑 *Total Admins:* ${admins.length}`;

    await conn.sendMessage(m.chat, { text: msg, mentions }, { quoted: m });
};

eagleplug.command = ['tagadmins', 'mentionadmins', 'tagadmin'];
eagleplug.tags = ['group'];
eagleplug.help = ['tagadmins <message>'];

module.exports = eagleplug;
