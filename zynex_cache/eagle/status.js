const os = require('os');
const speed = require('performance-now');

function runtime(seconds) {
    seconds = Number(seconds);
    var d = Math.floor(seconds / (3600 * 24));
    var h = Math.floor(seconds % (3600 * 24) / 3600);
    var m = Math.floor(seconds % 3600 / 60);
    var s = Math.floor(seconds % 60);
    var dDisplay = d > 0 ? d + (d == 1 ? ' day, ' : ' days, ') : '';
    var hDisplay = h > 0 ? h + (h == 1 ? ' hour, ' : ' hours, ') : '';
    var mDisplay = m > 0 ? m + (m == 1 ? ' minute, ' : ' minutes, ') : '';
    var sDisplay = s > 0 ? s + (s == 1 ? ' second' : ' seconds') : '';
    return dDisplay + hDisplay + mDisplay + sDisplay || '0 seconds';
}

let eagleplug = async (m, { conn, reply }) => {
    const timestamp = speed();
    const latensi = speed() - timestamp;

    const botName = global.botname || 'ZYNEX';
    const uptime = runtime(process.uptime());
    const totalMem = Math.round(os.totalmem() / 1024 / 1024);
    const freeMem = Math.round(os.freemem() / 1024 / 1024);
    const usedMem = totalMem - freeMem;
    const memPercent = ((usedMem / totalMem) * 100).toFixed(1);
    const cpuCount = os.cpus().length;
    const cpuModel = os.cpus()[0]?.model || 'Unknown';
    const platform = os.platform();
    const nodeVersion = process.version;
    const heapUsed = Math.round(process.memoryUsage().heapUsed / 1024 / 1024);
    const heapTotal = Math.round(process.memoryUsage().heapTotal / 1024 / 1024);
    const loadAvg = os.loadavg().map(l => l.toFixed(2)).join(' | ');

    let msg = `╔══════════════════════════════╗\n`;
    msg += `║   ⚡ *${botName} — SYSTEM STATUS*\n`;
    msg += `╠══════════════════════════════╣\n\n`;

    msg += `⏱️ *UPTIME & SPEED*\n`;
    msg += `│ Uptime: ${uptime}\n`;
    msg += `│ Response: ${latensi.toFixed(4)} ms\n`;
    msg += `│ Status: 🟢 Online\n\n`;

    msg += `🖥️ *SERVER*\n`;
    msg += `│ Platform: ${platform}\n`;
    msg += `│ CPU: ${cpuModel}\n`;
    msg += `│ Cores: ${cpuCount}\n`;
    msg += `│ Load: ${loadAvg}\n`;
    msg += `│ Node: ${nodeVersion}\n\n`;

    msg += `📊 *MEMORY*\n`;
    msg += `│ RAM: ${usedMem} MB / ${totalMem} MB (${memPercent}%)\n`;
    msg += `│ Heap: ${heapUsed} MB / ${heapTotal} MB\n\n`;

    msg += `╚══════════════════════════════╝\n`;
    msg += `_${botName} is running smoothly_`;

    return reply(msg);
};

eagleplug.command = ['botstatus', 'status'];
eagleplug.tags = ['main'];
eagleplug.help = ['botstatus'];

module.exports = eagleplug;
