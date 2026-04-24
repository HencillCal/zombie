const axios = require('axios');

let eagleplug = async (m, { text, conn, reply, prefix, command }) => {
    if (!text) return reply(`Example: ${prefix + command} <keyword>`);
    reply(mess.wait);

    try {
        const { data } = await axios.get(`https://apiskeith.top/search/yts?q=${encodeURIComponent(text)}`, { timeout: 15000 });

        if (!data || !data.status || !data.result || data.result.length === 0) {
            return reply('No YouTube results found.');
        }

        const results = data.result.slice(0, 5);

        let msg = `🔍 *YouTube Search: ${text}*\n━━━━━━━━━━━━━━━━━━━━━\n\n`;

        results.forEach((vid, i) => {
            msg += `*${i + 1}. ${vid.title}*\n`;
            msg += `👀 Views: ${Number(vid.views).toLocaleString()}\n`;
            msg += `⏱️ Duration: ${vid.duration}\n`;
            msg += `📅 ${vid.published}\n`;
            msg += `🔗 ${vid.url}\n\n`;
        });

        msg += `━━━━━━━━━━━━━━━━━━━━━\n💡 _Powered by Zynex-MD_`;

        await conn.sendMessage(m.chat, {
            text: msg,
            contextInfo: {
                externalAdReply: {
                    title: results[0].title,
                    body: `Views: ${Number(results[0].views).toLocaleString()}`,
                    thumbnailUrl: results[0].thumbnail || '',
                    mediaType: 1,
                    renderLargerThumbnail: true,
                    sourceUrl: results[0].url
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
