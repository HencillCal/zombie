const axios = require('axios');

let eagleplug = async (m, { conn, reply, text }) => {
    if (!text) return reply('Usage: .lyrics <song name>');
    
    try {
        await conn.sendMessage(m.chat, { react: { text: '🔍', key: m.key } });
        reply(`🔎 Searching lyrics for: *${text}*...`);
        
        const { data } = await axios.get(`https://api.brokenvzn.de5.net/api/lyrics/search?q=${encodeURIComponent(text)}`, { timeout: 15000 });

        if (!data || !data.status || !data.result || data.result.length === 0) {
            return reply('❌ Lyrics not found. Try a more specific song name.');
        }

        const song = data.result[0];

        let msg = `🎵 *${song.song}*\n`;
        msg += `👤 *Artist:* ${song.artist}\n`;
        msg += `━━━━━━━━━━━━━━━━━━━━━\n\n`;
        msg += song.lyrics.trim();
        msg += `\n\n━━━━━━━━━━━━━━━━━━━━━\n`;
        msg += `💡 _Powered by Zynex-MD_`;

        await conn.sendMessage(m.chat, {
            text: msg,
            contextInfo: {
                externalAdReply: {
                    title: song.song,
                    body: `Lyrics by ${song.artist}`,
                    thumbnailUrl: song.thumbnail || '',
                    mediaType: 1,
                    renderLargerThumbnail: true
                }
            }
        }, { quoted: m });
        
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

    } catch (err) {
        console.error('Lyrics error:', err.message);
        reply('❌ An error occurred while fetching lyrics. Please try again.');
    }
};

eagleplug.command = ['lyrics'];
eagleplug.tags = ['downloader'];
eagleplug.help = ['lyrics <song name>'];

module.exports = eagleplug;
