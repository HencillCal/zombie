const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
let eagleplug = async (m, { reply, conn, text, mime, quoted, prefix, command }) => {
  const { Sticker, StickerTypes } = require('wa-sticker-formatter');
  if (!m.quoted && !/image|video|webp/.test(mime)) return reply('📌 Reply to an image, video or sticker!\n\nUsage: ' + prefix + command + ' packname|author');
  if (!/image|video|webp/.test(mime)) return reply('📌 Reply to an image, video or sticker!');

  let [pack, author] = (text || '').split('|');
  pack = pack || global.packname || m.pushName;
  author = author || global.author || m.pushName;

  try {
    let media;
    try {
      media = await quoted.download();
    } catch (e1) {
      try {
        let mediaContent = quoted.msg || quoted;
        let type = /image/.test(mime) ? 'image' : /video/.test(mime) ? 'video' : 'sticker';
        let stream = await downloadContentFromMessage(mediaContent, type);
        let chunks = [];
        for await (let chunk of stream) chunks.push(chunk);
        media = Buffer.concat(chunks);
      } catch (e2) {
        return reply('❌ Failed to download media. It may have expired.');
      }
    }

    if (!media || media.length === 0) return reply('❌ Failed to download media. It may have expired.');

    if (/image/.test(mime) && !/webp/.test(mime)) {
      await conn.sendImageAsSticker(m.chat, media, m, { packname: pack.trim(), author: author.trim() });
    } else if (/video/.test(mime)) {
      await conn.sendVideoAsSticker(m.chat, media, m, { packname: pack.trim(), author: author.trim() });
    } else {
      let stickerResult = new Sticker(media, {
        pack: pack.trim(), author: author.trim(),
        type: StickerTypes.FULL, categories: ['🤩', '🎉'],
        id: '12345', quality: 75, background: 'transparent',
      });
      const buffer = await stickerResult.toBuffer();
      await conn.sendMessage(m.chat, { sticker: buffer }, { quoted: m });
    }
  } catch (e) {
    console.error('[ TAKE ERROR ]', e);
    reply('❌ Error while processing the media: ' + (e.message || 'Unknown error'));
  }
};

eagleplug.command = ['take', 'steal', 'rename'];
eagleplug.tags = ['sticker'];
eagleplug.help = ['take (reply to image/video/sticker) pack|author'];

module.exports = eagleplug;
