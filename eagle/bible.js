const axios = require('axios');

let eagleplug = async (m, { conn, reply }) => {
    try {
        await conn.sendMessage(m.chat, { react: { text: '📖', key: m.key } });

        const { data } = await axios.get('https://bible-api.com/?random=verse', { timeout: 15000 });

        if (!data) {
            return reply('Failed to fetch Bible verse.');
        }

        // bible-api.com format: { reference, text, translation_name, verses: [{book_name, chapter, verse, text}] }
        const verseText = data.text || (data.verses && data.verses[0]?.text) || '';
        const reference = data.reference || `${data.verses?.[0]?.book_name} ${data.verses?.[0]?.chapter}:${data.verses?.[0]?.verse}` || 'Unknown';
        const translation = data.translation_name || 'KJV';

        let msg = `📖 *BIBLE VERSE*\n`;
        msg += `━━━━━━━━━━━━━━━━━━━━━\n\n`;
        msg += `📕 *${reference}*\n\n`;
        msg += `_"${verseText.trim()}"_\n\n`;
        msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
        msg += `📗 Translation: ${translation}\n`;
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
