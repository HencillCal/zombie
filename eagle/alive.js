const os = require('os');

let eagleplug = async (m, { conn, reply, prefix }) => {
    const used = process.memoryUsage();
    const toMB = (bytes) => (bytes / 1024 / 1024).toFixed(2);
    let uptime = process.uptime();
    const d = Math.floor(uptime / 86400); uptime %= 86400;
    const h = Math.floor(uptime / 3600); uptime %= 3600;
    const min = Math.floor(uptime / 60);
    const sec = Math.floor(uptime % 60);
    const uptimeStr = `${d}d ${h}h ${min}m ${sec}s`;
    const totalMem = (os.totalmem() / 1024 / 1024).toFixed(2);
    const freeMem = (os.freemem() / 1024 / 1024).toFixed(2);

    return reply(
`🦅 *${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'} is Alive!*

┌─────────────────┐
│ 🤖 Bot: *${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'}*
│ 👑 Owner: *${global.ownername || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘'}*
│ 📦 Version: *${global.botversion || '2.0.0'}*
│ ⏱️ Uptime: *${uptimeStr}*
│ 🧠 RAM: *${toMB(used.heapUsed)}/${totalMem} MB*
│ 💾 Free Mem: *${freeMem} MB*
│ 💻 Platform: *${os.platform()}*
│ ⚡ Prefix: *${prefix}*
└─────────────────┘

> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗 — Always Running_ 🔥`);
};

eagleplug.help = ['alive'];
eagleplug.tags = ['main'];
eagleplug.command = ['alive', 'up', 'uptime', 'botinfo', 'botstatus'];
module.exports = eagleplug;
