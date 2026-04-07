const os = require('os');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, prefix }) => {
    const used = process.memoryUsage();
    const toMB = b => (b / 1024 / 1024).toFixed(2);
    let up = process.uptime();
    const d = Math.floor(up / 86400); up %= 86400;
    const h = Math.floor(up / 3600); up %= 3600;
    const min = Math.floor(up / 60);
    const sec = Math.floor(up % 60);
    const uptime = `${d}d ${h}h ${min}m ${sec}s`;
    const totalMem = (os.totalmem() / 1024 / 1024).toFixed(2);
    const freeMem = (os.freemem() / 1024 / 1024).toFixed(2);
    const botName = global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗';

    return reply(S(`${botName} — Status`, [
        `*Status:* 🟢 Online & Active`,
        `*Owner:* ${global.ownername || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘'}`,
        `*Version:* ${global.botversion || '2.0.0'}`,
        `*Uptime:* ${uptime}`,
        `*RAM Used:* ${toMB(used.heapUsed)} / ${totalMem} MB`,
        `*Free Mem:* ${freeMem} MB`,
        `*Platform:* ${os.platform()}`,
        `*Prefix:* [ ${prefix} ]`,
    ]));
};

eagleplug.help = ['alive'];
eagleplug.tags = ['main'];
eagleplug.command = ['alive', 'up', 'uptime', 'botinfo', 'botstatus'];
module.exports = eagleplug;
