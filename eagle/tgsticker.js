const axios = require('axios');

let eagleplug = async (m, { text, conn, reply, prefix, command }) => {
    if (!text) return reply(`Example: ${prefix + command} <keyword>`);
    reply(mess.wait);

    try {
        const { data } = await axios.get(`https://api.brokenvzn.de5.net/api/sticker/tgs?q=${encodeURIComponent(text)}`, { timeout: 15000 });

        if (!data || !data.status || !data.result || data.result.length === 0) {
            return reply('No Telegram sticker packs found.');
        }

        const results = data.result.slice(0, 3);

        for (let i = 0; i < results.length; i++) {
            const pack = results[i];
            const stickers = pack.stickers || [];

            let msg = `🎨 *Sticker Pack ${i + 1}/${results.length}*\n`;
            msg += `📦 *Name:* ${pack.title || pack.name}\n`;
            msg += `🏷️ *Type:* ${pack.type || 'image'}\n`;
            msg += `📊 *Stickers:* ${stickers.length}\n`;
            if (pack.tags && pack.tags.length > 0) {
                msg += `🔖 *Tags:* ${pack.tags.join(', ')}\n`;
            }

            reply(msg);

            const sendCount = Math.min(stickers.length, 5);
            for (let j = 0; j < sendCount; j++) {
                try {
                    const stk = stickers[j];
                    const stickerUrl = `https://api.telegram.org/file/bot${stk.file_id}`;

                    if (stk.thumb && stk.thumb.file_id) {
                        await conn.sendMessage(m.chat, {
                            sticker: { url: `https://tgs-to-gif.fly.dev/sticker/${stk.file_id}.webp` }
                        }, { quoted: m });
                    }
                } catch (e) {
                }
            }
        }

    } catch (err) {
        console.error('TG sticker error:', err.message);
        reply('An error occurred while searching Telegram stickers.');
    }
};

eagleplug.help = ['tgsticker <keyword>'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['tgsticker', 'tgs'];

module.exports = eagleplug;
