const os = require('os');
let eagleplug = async (m, { reply }) => {
    await m.reply(`🔍 _Codes speak louder than words, checking ${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'} speed..._`);
    const memoryUsage = process.memoryUsage();
    const cpuInfo = os.cpus().map(cpu => ({
        total: Object.values(cpu.times).reduce((a, b) => a + b, 0),
        times: cpu.times,
    }));
    const totalCpuInfo = cpuInfo.reduce((acc, cpu) => ({
        total: acc.total + cpu.total,
        times: {
            user: (acc.times.user || 0) + (cpu.times.user || 0),
            nice: (acc.times.nice || 0) + (cpu.times.nice || 0),
            sys: (acc.times.sys || 0) + (cpu.times.sys || 0),
            idle: (acc.times.idle || 0) + (cpu.times.idle || 0),
            irq: (acc.times.irq || 0) + (cpu.times.irq || 0),
        },
    }), { total: 0, times: {} });

    const startTime = performance.now();
    const latency = performance.now() - startTime;
    reply(`⚡ *${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'} System*: ${latency.toFixed(4)} ms\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗 — Always Fast_ 🔥`);
};

eagleplug.help = ['ping'];
eagleplug.tags = ['status'];
eagleplug.command = ['ping2'];
module.exports = eagleplug;
