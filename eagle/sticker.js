const axios = require('axios');

let eagleplug = async (m, { conn, prefix, command, reply, mime, quoted }) => {
    // stickertoimg / stoi — convert sticker back to image
    if (command === 'stickertoimg' || command === 'stoi') {
        if (!quoted) return reply(`🖼️ Reply to a sticker to convert it to an image.`);
        if (!/webp/.test(mime)) return reply(`❌ Reply to a *sticker* (webp) only.`);
        try {
            const media = await quoted.download();
            await conn.sendMessage(m.chat, { image: media, caption: '✅ Sticker converted to image.' }, { quoted: m });
        } catch (e) {
            reply(`❌ Failed to convert sticker: ${e.message}`);
        }
        return;
    }

    // sticker / s — convert image/video to sticker
    if (!quoted) return reply(`Reply to an image or video with *${prefix + command}*`);
    if (/image/.test(mime)) {
        const media = await quoted.download();
        await conn.sendImageAsSticker(m.chat, media, m, {
            packname: global.packname,
            author: global.author
        });
    } else if (/video/.test(mime)) {
        if ((quoted.msg || quoted).seconds > 31) return reply(`❌ Maximum 30 seconds for video stickers!`);
        const media = await quoted.download();
        await conn.sendVideoAsSticker(m.chat, media, m, {
            packname: global.packname,
            author: global.author
        });
    } else {
        return reply(`❌ Reply to an *image* or *video* to make a sticker.`);
    }
};

eagleplug.help = ['sticker (reply image/video)', 'stickertoimg (reply sticker)'];
eagleplug.tags = ['sticker'];
eagleplug.command = ['sticker', 's', 'stickertoimg', 'stoi'];

module.exports = eagleplug;
