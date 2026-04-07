const os = require('os');

let eagleplug = async (m, { reply, prefix }) => {
    const start = performance.now();
    const latency = (performance.now() - start).toFixed(4);
    const botName = global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗';
    return reply(`╭══〘 *⚡ Speed Test* 〙═⊷\n┃❍ *Latency:* ${latency} ms\n┃❍ *Platform:* ${os.platform()}\n┃❍ *Node:* ${process.version}\n┃❍ *Bot:* ${botName}\n╰══════════════════⊷`);
};

eagleplug.help = ['ping'];
eagleplug.tags = ['status'];
eagleplug.command = ['ping', 'ping2'];
module.exports = eagleplug;
