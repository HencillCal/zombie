let eagleplug = async (m, { conn, reply, prefix, sendBtn }) => {
    const start = Date.now();
    await conn.sendMessage(m.chat, { react: { text: '⚡', key: m.key } });
    const ping = Date.now() - start;

    const botName = global.botname || '𝘇𝘆𝗻𝗲𝘅-𝗺𝗱';
    const bar = (ms) => {
        const pct = Math.min(ms / 1000, 1);
        const filled = Math.round(pct * 10);
        return '█'.repeat(filled) + '░'.repeat(10 - filled);
    };
    const grade = ping < 100 ? '🟢 Excellent' : ping < 300 ? '🟡 Good' : ping < 600 ? '🟠 Fair' : '🔴 Poor';

    const body =
`╭══〘 *⚡ SPEED TEST* 〙═⊷
┃❍ *Response Time:* ${ping} ms
┃❍ *Speed Meter:* [${bar(ping)}]
┃❍ *Rating:* ${grade}
┃❍ *Status:* ${ping < 500 ? '✅ Stable' : '⚠️ Slow Network'}
╰══════════════════⊷`;

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

    return sendBtn('⚡ Speed Test', body, [
        { id: `${prefix}speed`, text: '🔄 Test Again' },
        { id: `${prefix}ping`, text: '🏓 Full Ping Info' },
    ]);
};

eagleplug.command = ['speed', 'speedtest'];
eagleplug.tags = ['main'];
eagleplug.help = ['speed'];

module.exports = eagleplug;
