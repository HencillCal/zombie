const os = require('os');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, sendBtn, prefix }) => {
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

    // Count total connected WhatsApp sessions across all Telegram users
    let totalSessions = 0;
    try {
        const fs = require('fs');
        const path = require('path');
        const cuFile = path.join(__dirname, '../cUsers.json');
        if (fs.existsSync(cuFile)) {
            const cu = JSON.parse(fs.readFileSync(cuFile, 'utf8'));
            for (const sessions of Object.values(cu)) {
                if (Array.isArray(sessions)) totalSessions += sessions.length;
            }
        }
    } catch (_) {}

    // Count loaded plugins
    let totalPlugins = 0;
    try {
        const fs = require('fs');
        const path = require('path');
        const pluginDir = path.join(__dirname, '../eagle');
        totalPlugins = fs.readdirSync(pluginDir).filter(f => f.endsWith('.js')).length;
    } catch (_) {}

    const body = [
        `┃❍ *Status:* 🟢 Online & Active`,
        `┃❍ *Owner:* ${global.ownername || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘'}`,
        `┃❍ *Version:* ${global.botversion || '2.0.0'}`,
        `┃❍ *Uptime:* ${uptime}`,
        `┃❍ *Sessions:* ${totalSessions} WhatsApp number(s)`,
        `┃❍ *Plugins:* ${totalPlugins} loaded`,
        `┃❍ *RAM Used:* ${toMB(used.heapUsed)} MB / ${totalMem} MB`,
        `┃❍ *RAM Free:* ${freeMem} MB`,
        `┃❍ *Platform:* ${os.platform()} (${os.arch()})`,
        `┃❍ *Prefix:* [ ${prefix} ]`,
    ].join('\n');

    return sendBtn(
        `${botName} — Status`,
        `╭══〘 *${botName} Status* 〙═⊷\n${body}\n╰══════════════════⊷`,
        [
            { id: `${prefix}menu`, text: '📋 Menu' },
            { id: `${prefix}ping2`, text: '⚡ Speed Test' },
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Channel', url: 'https://t.me/Eagle1591' }) },
        ]
    );
};

eagleplug.help = ['alive'];
eagleplug.tags = ['main'];
eagleplug.command = ['alive', 'up', 'uptime', 'botinfo', 'botstatus'];
module.exports = eagleplug;
