const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, prefix, command, reply, mime, quoted, downloadContentFromMessage }) => {
    if (!quoted) return reply(S('🖼️ Sticker Maker', [`*Usage:* Reply to an image/video with ${prefix}${command}`]));
    if (/image/.test(mime)) {
        let media = await quoted.download();
        await conn.sendImageAsSticker(m.chat, media, m, {
            packname: global.packname,
            author: global.author
        });
    } else if (/video/.test(mime)) {
        if ((quoted.msg || quoted).seconds > 31) return reply(S('⚠️ Too Long', ['*Reason:* Maximum video duration is 30 seconds!']));
        let media = await quoted.download();
        await conn.sendVideoAsSticker(m.chat, media, m, {
            packname: global.packname,
            author: global.author
        });
    } else {
        return reply(S('⚠️ Invalid Media', [
            `*Usage:* Reply to an image or video with ${prefix}${command}`,
            `*Max Duration:* 30 seconds for video`,
        ]));
    }
};

eagleplug.help = ['s'];
eagleplug.tags = ['sticker'];
eagleplug.command = ['s'];
module.exports = eagleplug;
