const axios = require('axios');

const API_BASE = 'https://api.brokenvzn.de5.net/api';

let eagleplug = async (m, { text, conn, reply, prefix, command }) => {
    if (!text) return reply(`Example: ${prefix + command} <song name>`);
    reply(mess.wait);

    try {
        const { data } = await axios.get(`${API_BASE}/music/search?q=${encodeURIComponent(text)}`, { timeout: 15000 });

        const results = data?.spotify?.results || data?.results || [];
        if (!results || results.length === 0) {
            return reply('No results found.');
        }

        const top = results.slice(0, 5);

        let msg = `🎵 *Spotify Search: ${text}*\n━━━━━━━━━━━━━━━━━━━━━\n\n`;

        top.forEach((track, i) => {
            const dur = track.duration ? Math.floor(track.duration / 60) + ':' + String(Math.floor(track.duration % 60)).padStart(2, '0') : 'N/A';
            msg += `*${i + 1}. ${track.title}*\n`;
            msg += `👤 Artist: ${track.artist || track.artistName || 'N/A'}\n`;
            msg += `💿 Album: ${track.album || 'N/A'}\n`;
            msg += `⏱️ Duration: ${dur}\n`;
            msg += `🔗 ${track.url || ''}\n\n`;
        });

        msg += `━━━━━━━━━━━━━━━━━━━━━\n💡 _Powered by Zynex-MD_`;

        await conn.sendMessage(m.chat, {
            text: msg,
            contextInfo: {
                externalAdReply: {
                    title: top[0].title,
                    body: top[0].artist || top[0].artistName || '',
                    thumbnailUrl: top[0].artwork || top[0].thumbnail || '',
                    mediaType: 1,
                    renderLargerThumbnail: true,
                    sourceUrl: top[0].url || ''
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
