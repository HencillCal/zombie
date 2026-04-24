let eagleplug = async (m, { reply, isOwner }) => {
    if (!isOwner) return reply(global.mess.owner);

    const fmt = global.formatUptime || ((ms) => {
        let s = Math.floor(ms / 1000);
        const d = Math.floor(s / 86400); s %= 86400;
        const h = Math.floor(s / 3600);  s %= 3600;
        const mn = Math.floor(s / 60);   s %= 60;
        return `${d}d ${h}h ${mn}m ${s}s`;
    });

    const totalMs   = Date.now() - (global.BOT_FIRST_START || Date.now());
    const sessionMs = Date.now() - (global.BOT_SESSION_START || Date.now());

    const firstBoot = global.BOT_FIRST_START
        ? new Date(global.BOT_FIRST_START).toLocaleString('en-GB', { timeZone: 'Africa/Nairobi' })
        : 'Unknown';

    reply(
        `╭══〘 *⏱️ BOT RUNTIME* 〙═⊷\n` +
        `┃\n` +
        `┃🌍 *Total Uptime*\n` +
        `┃⏳ ${fmt(totalMs)}\n` +
        `┃\n` +
        `┃🔄 *Current Session*\n` +
        `┃⚡ ${fmt(sessionMs)}\n` +
        `┃\n` +
        `┃📅 *First Boot*\n` +
        `┃🗓️ ${firstBoot}\n` +
        `┃\n` +
        `╰══════════════════⊷`
    );
};

eagleplug.command = ['runtime', 'uptime'];
eagleplug.tags    = ['owner'];
eagleplug.help    = ['runtime — show total & session uptime'];

module.exports = eagleplug;
