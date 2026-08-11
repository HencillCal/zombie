const axios = require('axios');

let eagleplug = async (m, { text, conn, reply, prefix, command }) => {
    if (!text) return reply(`Example: ${prefix + command} <query>`);
    reply(mess.wait);

    try {
        const { data } = await axios.get(`https://api.brokenvzn.de5.net/api/google?q=${encodeURIComponent(text)}`, { timeout: 15000 });

        if (!data || !data.status || !data.result || !data.result.items || data.result.items.length === 0) {
            return reply('No Google results found.');
        }

        const results = data.result.items.slice(0, 5);

        let msg = `🔍 *Google Search: ${text}*\n━━━━━━━━━━━━━━━━━━━━━\n\n`;

        results.forEach((item, i) => {
            msg += `*${i + 1}. ${item.title}*\n`;
            msg += `${item.snippet || ''}\n`;
            msg += `🔗 ${item.link}\n\n`;
        });

        msg += `━━━━━━━━━━━━━━━━━━━━━\n💡 _Powered by Zynex-MD_`;

        const ogImage = results[0].pagemap?.metatags?.[0]?.['og:image'] ||
                        results[0].pagemap?.cse_image?.[0]?.src || '';

        await conn.sendMessage(m.chat, {
            text: msg,
            contextInfo: {
                externalAdReply: {
                    title: `Google: ${text}`,
                    body: results[0].title,
                    thumbnailUrl: ogImage,
                    mediaType: 1,
                    renderLargerThumbnail: true,
                    sourceUrl: results[0].link
                }
            }
        }, { quoted: m });

    } catch (err) {
        console.error('Google search error:', err.message);
        reply('An error occurred while searching Google.');
    }
};

eagleplug.help = ['google <query>'];
eagleplug.tags = ['tools'];
eagleplug.command = ['google', 'gsearch'];

module.exports = eagleplug;
