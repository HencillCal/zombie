const axios = require('axios');

const API_BASE = 'https://api.brokenvzn.de5.net/api';

let eagleplug = async (m, { text, conn, reply, prefix, command }) => {
    if (!text) return reply(`Example: ${prefix + command} <keyword>`);
    reply(mess.wait);

    try {
        const { data } = await axios.get(`${API_BASE}/yt/search?q=${encodeURIComponent(text)}`, { timeout: 15000 });

        const results = data?.results || (Array.isArray(data) ? data : null);
        if (!results || results.length === 0) {
            return reply('No YouTube results found.');
        }

        const top = results.slice(0, 5);

        let msg = `🔍 *YouTube Search: ${text}*\n━━━━━━━━━━━━━━━━━━━━━\n\n`;

        top.forEach((vid, i) => {
            msg += `*${i + 1}. ${vid.title}*\n`;
            msg += `📺 Channel: ${vid.channel || 'Unknown'}\n`;
            msg += `👀 Views: ${Number(vid.views || 0).toLocaleString()}\n`;
            msg += `⏱️ Duration: ${vid.duration || 'N/A'}\n`;
            msg += `🔗 ${vid.url || vid.shortUrl || ''}\n\n`;
        });

        msg += `━━━━━━━━━━━━━━━━━━━━━\n💡 _Powered by Zynex-MD_`;

        await conn.sendMessage(m.chat, {
            text: msg,
            contextInfo: {
                externalAdReply: {
                    title: top[0].title,
                    body: `Channel: ${top[0].channel || 'Unknown'}`,
                    thumbnailUrl: top[0].thumbnail || '',
                    mediaType: 1,
                    renderLargerThumbnail: true,
                    sourceUrl: top[0].url || top[0].shortUrl || ''
                }
            }
        }, { quoted: m });

    } catch (err) {
        console.error('YT search error:', err.message);
        reply('An error occurred while searching YouTube.');
    }
};

eagleplug.help = ['yts <keyword>'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['yts', 'ytsearch'];

module.exports = eagleplug;
