const os = require('os');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply }) => {
    await m.reply(S('⚡ Speed Test', ['*Status:* Checking system speed...']));
    const start = performance.now();
    const latency = performance.now() - start;
    reply(S(`⚡ ${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'} Speed`, [
        `*Latency:* ${latency.toFixed(4)} ms`,
        `*Platform:* ${os.platform()}`,
        `*Node:* ${process.version}`,
    ]));
};

eagleplug.help = ['ping'];
eagleplug.tags = ['status'];
eagleplug.command = ['ping2'];
module.exports = eagleplug;
