const fs = require('fs');
const os = require('os');

// Cache command count — only recalculate every 5 minutes
let _cmdCache = null;
let _cmdCacheTs = 0;
function countCommands() {
    const now = Date.now();
    if (_cmdCache && now - _cmdCacheTs < 300000) return _cmdCache;
    try {
        const pluginDir = './eagle';
        const files = fs.readdirSync(pluginDir).filter(f => f.endsWith('.js'));
        const seen = new Set();
        for (const file of files) {
            try {
                const p = require(`${pluginDir}/${file}`);
                if (p && p.command) {
                    const cmds = Array.isArray(p.command) ? p.command : [p.command];
                    cmds.forEach(c => seen.add(c));
                }
            } catch {}
        }
        _cmdCache = { plugins: files.length, commands: seen.size };
        _cmdCacheTs = now;
        return _cmdCache;
    } catch {
        return { plugins: '?', commands: '?' };
    }
}

function fmtUptime(s) {
    s = Math.floor(s);
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600);  s %= 3600;
    const m = Math.floor(s / 60);    s %= 60;
    if (d) return `${d}d ${h}h ${m}m ${s}s`;
    if (h) return `${h}h ${m}m ${s}s`;
    return `${m}m ${s}s`;
}

let eagleplug = async (m, { conn, prefix, sendBtn, trashpic }) => {
    const botName    = global.botname    || '𝘇𝘆𝗻𝗲𝘅-𝗺𝗱';
    const ownerName  = global.ownername  || 'Lord Eagle';
    const ownerNum   = (global.owner?.[0] || '254717459770');
    const version    = global.botversion || '2.0.0';
    const mode       = global.public ? '🌍 Public' : '🔒 Private';
    const pfx        = prefix || global.xprefix || '.';
    const uptime     = fmtUptime(process.uptime());
    const { plugins, commands } = countCommands();
    const mem        = process.memoryUsage();
    const ramMB      = (mem.rss / 1048576).toFixed(1);
    const nodeV      = process.version;
    const now        = new Date().toLocaleString('en-GB', {
        timeZone: 'Africa/Nairobi',
        dateStyle: 'medium',
        timeStyle: 'short',
    });

    const caption =
`╭══〘 *🤖 BOT PROFILE* 〙═⊷
┃
┃❍ *Name:* ${botName}
┃❍ *Version:* v${version}
┃❍ *Mode:* ${mode}
┃❍ *Prefix:* [ ${pfx} ]
┃
╰══〘 *👑 OWNER* 〙═⊷
┃
┃❍ *Name:* ${ownerName}
┃❍ *Number:* +${ownerNum}
┃
╰══〘 *📊 STATS* 〙═⊷
┃
┃❍ *Plugins:* ${plugins}
┃❍ *Commands:* ${commands}+
┃❍ *Uptime:* ${uptime}
┃❍ *RAM:* ${ramMB} MB
┃❍ *Node.js:* ${nodeV}
┃❍ *Time:* ${now}
┃
╰══════════════════⊷`;

    return await conn.sendMessage(m.chat, {
        image: trashpic,
        caption,
        contextInfo: {
            externalAdReply: {
                title: botName,
                body: `Developed by ${ownerName}`,
                sourceUrl: 'https://t.me/Eagle1591',
                mediaType: 1,
                renderLargerThumbnail: false,
            }
        }
    }, { quoted: m });
};

eagleplug.command = ['botinfo', 'info'];
eagleplug.tags = ['main'];
eagleplug.help = ['botinfo'];

module.exports = eagleplug;
