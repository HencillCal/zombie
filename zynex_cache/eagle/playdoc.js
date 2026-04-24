const axios = require('axios');
const fs = require('fs');
const path = require('path');
let eagleplug = async (m, { text, reply, conn, prefix, command }) => {
  try {
    const yts = require('yt-search');
    const ffmpeg = require('fluent-ffmpeg');

    if (!text) return reply(`🎵 What song do you want to download?\nExample: ${prefix + command} faded`);

    let search = await yts(text);
    if (!search.all || !search.all.length) return reply('❌ No results found.');

    let video = search.all[0];
    const apiUrl = `https://api.privatezia.biz.id/api/downloader/ytmp3?url=${encodeURIComponent(video.url)}`;

    let { data } = await axios.get(apiUrl);
    if (!data || !data.status) return reply('⚠️ Failed to fetch download data.');

    let title = video.title.replace(/[^a-zA-Z0-9 ]/g, '');
    let outputFileName = `${title}.mp3`;
    let outputPath = path.join(__dirname, '..', outputFileName);
    let downloadUrl = data.result?.downloadUrl || data.url;

    if (!downloadUrl) return reply('⚠️ Download URL not found in API response.');

    const response = await axios({ url: downloadUrl, method: 'GET', responseType: 'stream' });
    if (response.status !== 200) return reply('⚠️ API didn\'t respond correctly. Try again later.');

    await reply(`⬇️ Downloading *${video.title}* as document...`);

    ffmpeg(response.data)
      .toFormat('mp3')
      .save(outputPath)
      .on('end', async () => {
        await conn.sendMessage(m.chat, {
          document: { url: outputPath },
          mimetype: 'audio/mpeg',
          caption: '© 𝐙𝐘𝐍𝐄𝐗 𝐁𝐎𝐓',
          fileName: outputFileName,
        }, { quoted: m });
        try { fs.unlinkSync(outputPath); } catch (_) {}
      })
      .on('error', (err) => reply('❌ Download failed: ' + err.message));

  } catch (error) {
    reply('❌ Download failed\n' + error.message);
  }
};

eagleplug.command = ['playdoc', 'songdoc', 'audiodoc'];
eagleplug.tags = ['media'];
eagleplug.help = ['playdoc <song title>'];

module.exports = eagleplug;
