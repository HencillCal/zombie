const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, text, command, prefix, sender, pushname }) => {
    if (!text) return reply(S(`📩 ${command === 'request' ? 'Request' : 'Suggest'}`, [
        `*Usage:* ${prefix}${command} <your message>`,
        `*Example:* ${prefix}${command} the .play command is broken`,
    ]));
    const groupId = '120363400441291112@g.us';
    const header = `*| ${command === 'request' ? 'FEATURE REQUEST' : 'SUGGESTION/BUG REPORT'} |*`;
    const body = `\n\n*User:* @${sender.split('@')[0]}\n*Name:* ${pushname}\n*Message:* ${text}`;
    try {
        await conn.sendMessage(groupId, { text: header + body, mentions: [sender] }, { quoted: m });
    } catch (_) {}
    return conn.sendMessage(m.chat, {
        text: `${header}\n\n*Hey ${pushname}, your ${command === 'request' ? 'request' : 'suggestion'} has been forwarded to the support team!*\n*Please wait for a response...*${body}`,
        mentions: [sender],
    }, { quoted: m });
};

eagleplug.help = ['suggest'];
eagleplug.tags = ['main'];
eagleplug.command = ['suggest', 'request', 'report', 'bugreport'];
module.exports = eagleplug;
