let eagleplug = async (m, { reply, conn }) => {
  try {
    const quotedMessage = m.msg?.contextInfo?.quotedMessage;

    if (!quotedMessage) return m.reply('❌ Please reply to a status message');

    if (!m.quoted?.chat?.endsWith('@broadcast')) {
      return m.reply('⚠️ That message is not a status! Please reply to a status message.');
    }

    const mediaBuffer = await conn.downloadMediaMessage(m.quoted);
    if (!mediaBuffer || mediaBuffer.length === 0) {
      return m.reply('🚫 Could not download the status media. It may have expired.');
    }

    let payload;
    let mediaType;

    if (quotedMessage.imageMessage) {
      mediaType = 'image';
      payload = { image: mediaBuffer, caption: quotedMessage.imageMessage.caption || '📸 Saved status image', mimetype: 'image/jpeg' };
    } else if (quotedMessage.videoMessage) {
      mediaType = 'video';
      payload = { video: mediaBuffer, caption: quotedMessage.videoMessage.caption || '🎥 Saved status video', mimetype: 'video/mp4' };
    } else {
      return m.reply('❌ Only image and video statuses can be saved!');
    }

    await conn.sendMessage(m.sender, payload, { quoted: m });
    return m.reply(`✅  ${mediaType} Saved by 𝐙𝐘𝐍𝐄𝐗!`);

  } catch (error) {
    console.error('Save error:', error);
    if (error.message.includes('404') || error.message.includes('not found')) {
      return m.reply('⚠️ The status may have expired or been deleted.');
    }
    return m.reply('❌ Failed to save status. Error: ' + error.message);
  }
};

eagleplug.command = ['save', 'savestatus'];
eagleplug.tags = ['media'];
eagleplug.help = ['save (reply to a status)'];

module.exports = eagleplug;
