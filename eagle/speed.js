const performanceNow = require('performance-now');

let eagleplug = async (m, { conn, isOwner, reply }) => {
    if (!isOwner) return reply(global.mess.owner);
    const botNum = conn.decodeJid(conn.user.id).split('@')[0];
    if (global.subBots && global.subBots[botNum]) return;

    const timestamp = performanceNow();
    const latensi = performanceNow() - timestamp;

    await conn.sendMessage(m.chat, {
        text: `${latensi.toFixed(4)} _𝐬𝐞𝐜𝐨𝐧𝐝𝐬_\n ©𝐙𝐘𝐍𝐄𝐗-𝐌𝐃`
    }, { quoted: m });
};

eagleplug.command = ['speed', 'test'];
eagleplug.tags = ['owner'];
eagleplug.help = ['speed'];

module.exports = eagleplug;
