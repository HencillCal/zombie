let eagleplug = async (m, { conn, reply, text, prefix, command, isAdmins, isOwner }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!text) return reply(`*Usage:* ${prefix + command} Question|Option1|Option2|Option3\n\n*Example:* ${prefix + command} Best language?|JavaScript|Python|Rust`);

    let parts = text.split('|').map(p => p.trim()).filter(p => p);
    if (parts.length < 3) return reply('❌ Please provide a question and at least 2 options separated by |');

    let question = parts[0];
    let options = parts.slice(1);

    if (options.length > 12) return reply('❌ Maximum 12 options allowed.');

    try {
        await conn.sendMessage(m.chat, {
            poll: {
                name: question,
                values: options,
                selectableCount: 1
            }
        }, { quoted: m });
    } catch (err) {
        console.error(err);
        reply(global.mess.error);
    }
};

eagleplug.help = ['poll'];
eagleplug.tags = ['group'];
eagleplug.command = ['poll', 'vote'];

module.exports = eagleplug;
