let eagleplug = async (m, { conn, text, reply, isOwner, isAdmins, participants }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    let msg = text || '📢 Message from admin';
    let mentions = participants.map(p => p.id);

    await conn.sendMessage(m.chat, { text: msg, mentions }, { quoted: m });
};

eagleplug.command = ['hidetag', 'htag', 'silent'];
eagleplug.tags = ['group'];
eagleplug.help = ['hidetag <message>'];

module.exports = eagleplug;
