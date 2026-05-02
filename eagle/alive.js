const { runtime } = require('../library/lib/function');
const os = require('os');

function fmtBytes(b) {
    if (b >= 1073741824) return (b / 1073741824).toFixed(1) + ' GB';
    return (b / 1048576).toFixed(1) + ' MB';
}

let eagleplug = async (m, { conn, prefix, sendBtn }) => {
    const botName   = global.botname   || '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃';
    const ownerName = global.ownername || 'Lord Eagle';
    const pushname  = m.pushName || 'User';
    const uptime    = runtime(process.uptime());
    const mem       = process.memoryUsage();
    const ram       = fmtBytes(mem.rss);
    const pfx       = prefix || global.xprefix || '.';
    const mode      = global.public ? '🌍 Public' : '🔒 Private';
    const platform  = os.platform();

    const body =
        `╭══〘 *${botName}* 〙═⊷\n` +
        `┃❍ *Status:* 🟢 Online & Active\n` +
        `┃❍ *Uptime:* ${uptime}\n` +
        `┃❍ *Owner:* ${ownerName}\n` +
        `┃❍ *Mode:* ${mode}\n` +
        `┃❍ *Prefix:* [ ${pfx} ]\n` +
        `┃❍ *RAM:* ${ram}\n` +
        `┃❍ *Platform:* ${platform}\n` +
        `╰══════════════════⊷\n` +
        `> Yo ${pushname}! I'm alive and running 💪`;

    return sendBtn(`🟢 ${botName} IS ALIVE`, body, [
        { id: `${prefix}ping`, text: '🏓 Ping' },
        { id: `${prefix}menu`, text: '📋 Menu' },
        { id: `${prefix}botinfo`, text: '🤖 Bot Info' },
    ], ownerName);
};

eagleplug.command = ['alive', 'test'];
eagleplug.tags = ['main'];
eagleplug.help = ['alive'];
module.exports = eagleplug;
