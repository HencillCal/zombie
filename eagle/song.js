const axios = require('axios');
const yts = require('yt-search');
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

async function tryApi(url) {
  const api = `https://apis.ostyado.space/api/downloader/mp3?url=${encodeURIComponent(url)}`;
  const { data } = await axios.get(api, { timeout: 20000 });
  const audio = data?.result?.download || data?.result?.url;
  if (!audio) throw new Error('No audio link in response');
  // verify the file link is reachable
  await axios.head(audio, { timeout: 10000 });
  return { audio, title: data?.result?.title };
}

async function tryYtDlp(url, videoId) {
  const outFile = path.join(os.tmpdir(), `zynex_${videoId}.mp3`);
  if (fs.existsSync(outFile)) fs.unlinkSync(outFile);
  await new Promise((resolve, reject) => {
    exec(
      `yt-dlp -x --audio-format mp3 --audio-quality 5 --no-playlist -o "${outFile}" "${url}"`,
      { timeout: 90000 },
      (err) => err ? reject(err) : resolve()
    );
  });
  return outFile;
}

let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
  if (!text) return reply(`❌ Example:\n${prefix}play faded\n${prefix}play https://youtu.be/dQw4w9WgXcQ`);

  try {
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

    let url = text;
    let title = '';
    let thumbnail = '';

    if (!text.includes('youtu')) {
      const search = await yts(text);
      const video = search.videos[0];
      if (!video) return reply('❌ Song not found.');
      url = video.url;
      title = video.title;
      thumbnail = video.thumbnail;
    }

    const videoId = url.match(/[?&]v=([^&]+)/)?.[1] || url.split('/').pop().split('?')[0];

    let audioSource = null;
    let isBuffer = false;

    // Try API first (works on panel/VPS)
    try {
      const result = await tryApi(url);
      audioSource = result.audio;
      title = title || result.title;
      console.log('[ PLAY ] API success');
    } catch (e) {
      console.log(`[ PLAY ] API blocked/failed (${e.message}), using yt-dlp...`);
      // Fallback: yt-dlp (always works)
      const filePath = await tryYtDlp(url, videoId);
      audioSource = fs.readFileSync(filePath);
      fs.unlinkSync(filePath);
      isBuffer = true;
      console.log('[ PLAY ] yt-dlp success');
    }

    const audioPayload = isBuffer ? audioSource : { url: audioSource };
    const docPayload = isBuffer ? audioSource : { url: audioSource };

    await conn.sendMessage(m.chat, {
      audio: audioPayload,
      mimetype: 'audio/mpeg',
      ptt: false,
      contextInfo: {
        externalAdReply: {
          title: title || 'Audio',
          body: 'Zynex Downloader',
          thumbnailUrl: thumbnail,
          mediaType: 1,
          renderLargerThumbnail: true,
          sourceUrl: url,
        },
      },
    }, { quoted: m });

    await conn.sendMessage(m.chat, {
      document: docPayload,
      mimetype: 'audio/mpeg',
      fileName: `${title || 'audio'}.mp3`,
    }, { quoted: m });

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

  } catch (err) {
    console.error('[ PLAY ] Error:', err.message);
    reply('❌ Error downloading mp3.').catch(() => {});
  }
};

eagleplug.help = ['play <song name>'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['play', 'song'];

module.exports = eagleplug;
