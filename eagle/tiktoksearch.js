const axios = require('axios');

let eagleplug = async (m, { text, conn, reply, prefix, command }) => {
    if (!text) return reply(`Example: ${prefix + command} <keyword>`);
    reply(mess.wait);

    try {
        const { data } = await axios.get(`https://api.brokenvzn.de5.net/api/tiktok/search?q=${encodeURIComponent(text)}`, { timeout: 15000 });

        if (!data || !data.status || !data.result || data.result.length === 0) {
            return reply('No TikTok results found.');
        }

        const results = data.result.slice(0, 3);

        for (let i = 0; i < results.length; i++) {
            const vid = results[i];
            const caption = `🎬 *TikTok ${i + 1}/${results.length}*\n` +
                `📝 ${vid.title || 'No title'}\n` +
                `👤 ${vid.author?.nickname || 'Unknown'}\n` +
                `⏱️ ${vid.duration}s\n\n` +
                `💡 _Powered by Zynex-MD_`;

            try {
                await conn.sendMessage(m.chat, {
                    video: { url: vid.play },
                    caption: caption,
                    mimetype: 'video/mp4'
                }, { quoted: m });
            } catch (e) {
                reply(`Failed to send video ${i + 1}: ${e.message}`);
            }
        }

    } catch (err) {
        console.error('TikTok search error:', err.message);
        reply('An error occurred while searching TikTok.');
    }
};

eagleplug.help = ['tiktoksearch <keyword>'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['tiktoksearch'];

module.exports = eagleplug;
