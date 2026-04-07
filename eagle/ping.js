const os = require('os');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, sendBtn, prefix }) => {
    const start = performance.now();
    const latency = (performance.now() - start).toFixed(4);
    const botName = global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗';
    const body = `╭══〘 *⚡ Speed Test* 〙═⊷\n┃❍ *Latency:* ${latency} ms\n┃❍ *Platform:* ${os.platform()}\n┃❍ *Node:* ${process.version}\n╰══════════════════⊷`;
    return sendBtn(`⚡ ${botName} Speed`, body, [
        { id: `${prefix}ping2`, text: '🔄 Test Again' },
        { id: `${prefix}alive`, text: '🟢 Bot Status' },
        { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Channel', url: 'https://t.me/Eagle1591' }) },
    ]);
};

eagleplug.help = ['ping'];
eagleplug.tags = ['status'];
eagleplug.command = ['ping', 'ping2'];
module.exports = eagleplug;
