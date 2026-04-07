const axios = require('axios');

let eagleplug = async (m, { conn, reply }) => {
    try {
        const res = await axios.get('https://apiskeith.top/fun/meme', { timeout: 15000 });
        const data = res.data;
        if (!data?.url) return reply('⚠️ Could not fetch a meme, try again!');
        await conn.sendMessage(m.chat, {
            image: { url: data.url },
            caption: `😂 *${data.title || 'Meme'}*\n👤 by u/${data.author || 'unknown'}\n⬆️ ${data.ups || 0} upvotes\n\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`
        }, { quoted: m });
    } catch (e) {
        return reply(`⚠️ Error fetching meme: ${e.message}`);
    }
};

eagleplug.help = ['meme'];
eagleplug.tags = ['fun'];
eagleplug.command = ['meme', 'memes'];
module.exports = eagleplug;
