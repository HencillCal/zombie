const axios = require('axios');

let eagleplug = async (m, { text, conn, reply, prefix, command }) => {
    if (!text) return reply(`Example: ${prefix + command} <song name>`);
    reply(mess.wait);

    try {
        const { data } = await axios.get(`https://apiskeith.top/search/spotify?q=${encodeURIComponent(text)}`, { timeout: 15000 });

        if (!data || !data.status || !data.result || data.result.length === 0) {
            return reply('No results found.');
        }

        const results = data.result.slice(0, 5);

        let msg = `🎵 *Spotify Search: ${text}*\n━━━━━━━━━━━━━━━━━━━━━\n\n`;

        results.forEach((track, i) => {
            msg += `*${i + 1}. ${track.title}*\n`;
            msg += `👤 Artist: ${track.artist}\n`;
            msg += `⏱️ Duration: ${track.duration}\n`;
            msg += `🔥 Popularity: ${track.popularity}\n`;
            msg += `🔗 ${track.url}\n\n`;
        });

        msg += `━━━━━━━━━━━━━━━━━━━━━\n💡 _Powered by Zynex-MD_`;

        await conn.sendMessage(m.chat, {
            text: msg,
            contextInfo: {
                externalAdReply: {
                    title: results[0].title,
                    body: results[0].artist,
                    thumbnailUrl: results[0].thumbnail || '',
                    mediaType: 1,
                    renderLargerThumbnail: true,
                    sourceUrl: results[0].url
                }
            }
        }, { quoted: m });

    } catch (err) {
        console.error('Spotify search error:', err.message);
        reply('An error occurred while searching Spotify.');
    }
};

eagleplug.help = ['spotify <song name>'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['spotify', 'spotifysearch'];

module.exports = eagleplug;
