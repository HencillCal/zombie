const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, prefix, command, reply, mime, quoted, args }) => {

    // ── toimg: convert sticker → image ───────────────────────────────
    if (command === 'toimg' || command === 'stickertoimg' || command === 'stoi') {
        if (!quoted) return reply(S('🖼️ Sticker to Image', [`*Usage:* Reply to a sticker with ${prefix}${command}`]));
        if (!(mime === 'image/webp' || /sticker/.test(mime))) {
            return reply(S('⚠️ Not a Sticker', ['*Reason:* Please reply to a sticker message.']));
        }
        const media = await quoted.download();
        await conn.sendMessage(m.chat, { image: media, caption: S('🖼️ Converted Sticker', ['*Status:* ✅ Sticker converted to image']) }, { quoted: m });
        return;
    }

    // ── steal: adopt a sticker with custom pack name ─────────────────
    if (command === 'steal' || command === 'take') {
        if (!quoted) return reply(S('🎨 Steal Sticker', [`*Usage:* Reply to a sticker with ${prefix}${command} [PackName] [Author]`]));
        if (!(mime === 'image/webp' || /sticker/.test(mime))) {
            return reply(S('⚠️ Not a Sticker', ['*Reason:* Please reply to a sticker.']));
        }
        const packname = args[0] || global.packname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗';
        const author   = args[1] || global.author   || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘';
        const media    = await quoted.download();
        await conn.sendImageAsSticker(m.chat, media, m, { packname, author });
        return;
    }

    // ── s: make sticker from image/video ────────────────────────────
    if (!quoted) return reply(S('🖼️ Sticker Maker', [
        `*Usage:* Reply to an image/video with ${prefix}s`,
        `*Convert sticker → image:* ${prefix}toimg`,
        `*Steal sticker:* ${prefix}steal`,
    ]));
    if (/image/.test(mime)) {
        const media = await quoted.download();
        await conn.sendImageAsSticker(m.chat, media, m, {
            packname: global.packname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗',
            author:   global.author   || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘',
        });
    } else if (/video/.test(mime)) {
        if ((quoted.msg || quoted).seconds > 31) return reply(S('⚠️ Too Long', ['*Reason:* Maximum video duration is 30 seconds!']));
        const media = await quoted.download();
        await conn.sendVideoAsSticker(m.chat, media, m, {
            packname: global.packname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗',
            author:   global.author   || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘',
        });
    } else {
        return reply(S('⚠️ Invalid Media', [
            `*Usage:* Reply to an image or video`,
            `*Max Duration:* 30 seconds for video`,
        ]));
    }
};

eagleplug.help = ['s'];
eagleplug.tags = ['sticker'];
eagleplug.command = ['s', 'sticker', 'toimg', 'stickertoimg', 'stoi', 'steal'];
module.exports = eagleplug;
