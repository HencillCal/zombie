const axios = require('axios');

let eagleplug = async (m, { conn, reply }) => {
    try {
        await conn.sendMessage(m.chat, { react: { text: '📖', key: m.key } });

        const { data } = await axios.get('https://apiskeith.top/random/bible', { timeout: 15000 });

        if (!data || !data.status || !data.result) {
            return reply('Failed to fetch Bible verse.');
        }

        const verse = data.result.verse;
        const translation = data.result.translation;

        let msg = `📖 *BIBLE VERSE*\n`;
        msg += `━━━━━━━━━━━━━━━━━━━━━\n\n`;
        msg += `📕 *${verse.book} ${verse.chapter}:${verse.verse}*\n\n`;
        msg += `_"${verse.text}"_\n\n`;
        msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
        msg += `📗 Translation: ${translation.name}\n`;
        msg += `🌐 Language: ${translation.language}\n`;
        msg += `💡 _Powered by Zynex-MD_`;

        await conn.sendMessage(m.chat, { text: msg }, { quoted: m });
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

    } catch (err) {
        console.error('Bible error:', err.message);
        reply('An error occurred while fetching the Bible verse.');
    }
};

eagleplug.command = ['bible', 'verse'];
eagleplug.tags = ['tools'];
eagleplug.help = ['bible'];

module.exports = eagleplug;
