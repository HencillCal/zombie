const axios = require('axios');

let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
    if (!text) return reply(`🖼️ *Wallpaper Search*\n\nSearch and download HD wallpapers.\n\n📝 Usage: ${prefix + command} <query>\nExample: ${prefix + command} anime\nExample: ${prefix + command} nature`);

    try {
        await conn.sendMessage(m.chat, { react: { text: '🖼️', key: m.key } });

        const { data } = await axios.get(`https://apiskeith.top/download/wallpaper?q=${encodeURIComponent(text)}&page=1`, { timeout: 15000 });

        if (!data || !data.status || !data.result || data.result.length === 0) {
            return reply(`❌ No wallpapers found for "${text}".`);
        }

        const wallpapers = data.result.slice(0, 5);

        for (const wp of wallpapers) {
            const imgUrl = wp.image && wp.image[0] ? wp.image[0] : null;
            if (imgUrl) {
                await conn.sendMessage(m.chat, {
                    image: { url: imgUrl },
                    caption: `🖼️ *${wp.type || 'Wallpaper'}*`
                }, { quoted: m });
            }
        }

    } catch (err) {
        reply('❌ Failed to fetch wallpapers: ' + err.message);
    }
};

eagleplug.command = ['wallpaper', 'wall'];
eagleplug.tags = ['downloader'];
eagleplug.help = ['wallpaper <query>'];

module.exports = eagleplug;
