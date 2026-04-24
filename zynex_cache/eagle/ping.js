const os = require('os');

function fmtBytes(bytes) {
    if (bytes >= 1073741824) return (bytes / 1073741824).toFixed(2) + ' GB';
    if (bytes >= 1048576)    return (bytes / 1048576).toFixed(2)    + ' MB';
    return (bytes / 1024).toFixed(2) + ' KB';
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

let eagleplug = async (m, { conn, prefix, sendBtn }) => {
    const start = Date.now();
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });
    const ping = Date.now() - start;

    const mem   = process.memoryUsage();
    const total = os.totalmem();
    const free  = os.freemem();
    const used  = total - free;
    const cpu   = os.cpus()[0]?.model?.trim() || 'Unknown CPU';
    const cores = os.cpus().length;
    const load  = os.loadavg()[0].toFixed(2);
    const nodeV = process.version;
    const plat  = os.platform();
    const uptime = fmtUptime(process.uptime());
    const botName = global.botname || '𝘇𝘆𝗻𝗲𝘅-𝗺𝗱';

    const body =
`╭══〘 *🏓 PING RESULTS* 〙═⊷
┃❍ *Response:* ${ping} ms ${ping < 200 ? '🟢' : ping < 500 ? '🟡' : '🔴'}
┃❍ *Speed:* ${ping < 200 ? 'Fast ⚡' : ping < 500 ? 'Normal 🚶' : 'Slow 🐢'}
╰══════════════════⊷

╭══〘 *💻 SYSTEM INFO* 〙═⊷
┃❍ *CPU:* ${cpu}
┃❍ *Cores:* ${cores}
┃❍ *Load:* ${load}%
┃❍ *Platform:* ${plat}
┃❍ *Node.js:* ${nodeV}
╰══════════════════⊷

╭══〘 *🗄️ MEMORY* 〙═⊷
┃❍ *Bot RAM:* ${fmtBytes(mem.rss)}
┃❍ *Heap Used:* ${fmtBytes(mem.heapUsed)} / ${fmtBytes(mem.heapTotal)}
┃❍ *System RAM:* ${fmtBytes(used)} / ${fmtBytes(total)}
┃❍ *Free RAM:* ${fmtBytes(free)}
╰══════════════════⊷

╭══〘 *⏱️ UPTIME* 〙═⊷
┃❍ *Runtime:* ${uptime}
╰══════════════════⊷`;

    await conn.sendMessage(m.chat, { react: { text: '🏓', key: m.key } });

    return sendBtn(`🏓 ${botName} Ping`, body, [
        { id: `${prefix}ping`, text: '🔄 Refresh Ping' },
        { id: `${prefix}menu`, text: '🏠 Main Menu' },
    ]);
};

eagleplug.help = ['ping'];
eagleplug.tags = ['main'];
eagleplug.command = ['ping', 'ping2'];

module.exports = eagleplug;
