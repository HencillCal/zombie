const { Sticker, StickerTypes } = require('wa-sticker-formatter');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, msgR, pushname }) => {
    if (!msgR) return reply(S('🎨 Take Sticker', ['*Usage:* Quote an image, video, or sticker with .take']));
    let media;
    if (msgR.imageMessage) media = msgR.imageMessage;
    else if (msgR.videoMessage) media = msgR.videoMessage;
    else if (msgR.stickerMessage) media = msgR.stickerMessage;
    else return reply(S('⚠️ Take Error', ['*Reason:* Reply to an image, video, or sticker.']));
    try {
        const result = await conn.downloadAndSaveMediaMessage(media);
        const sticker = new Sticker(result, {
            pack: pushname || 'ZYNEX-MD',
            author: pushname || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘',
            type: StickerTypes.FULL,
            categories: ['🤩', '🎉'],
            id: '12345',
            quality: 70,
            background: 'transparent',
        });
        const buf = await sticker.toBuffer();
        return conn.sendMessage(m.chat, { sticker: buf }, { quoted: m });
    } catch (e) {
        return reply(S('⚠️ Take Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['take'];
eagleplug.tags = ['sticker'];
eagleplug.command = ['take'];
module.exports = eagleplug;
