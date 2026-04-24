let eagleplug = async (m, { conn, text, reply, isOwner, isAdmins, prefix, command }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    let target = m.mentionedJid[0] || (m.quoted ? m.quoted.sender : null);
    if (!target && text) {
        let num = text.split(' ')[0].replace(/[^0-9]/g, '');
        if (num) target = num + '@s.whatsapp.net';
    }

    if (!target) return reply(`Usage: ${prefix + command} @user <message>\nOr reply to a message with ${prefix}totag <message>`);

    let customMsg = text ? text.replace(/^@\d+\s*/, '').trim() : 'You have been tagged!';

    await conn.sendMessage(m.chat, {
        text: `📌 *Tag Message*\n\n@${target.split('@')[0]}\n\n${customMsg}`,
        mentions: [target]
    }, { quoted: m });
};

eagleplug.command = ['totag', 'pingtag'];
eagleplug.tags = ['group'];
eagleplug.help = ['totag @user <message>'];

module.exports = eagleplug;
