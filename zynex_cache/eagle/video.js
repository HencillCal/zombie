const axios = require('axios');
let eagleplug = async (m, { text, reply, conn, prefix, command }) => {
  try {
    if (!text) return reply(`What video do you want to download?\nExample: ${prefix + command} faded`);

    let videoUrl = '';
    let videoTitle = '';
    let videoThumbnail = '';

    if (text.startsWith('http://') || text.startsWith('https://')) {
      videoUrl = text;
    } else {
      const yts = require('yt-search');
      const { videos } = await yts(text);
      if (!videos || videos.length === 0) return reply('No videos found!');
      videoUrl = videos[0].url;
      videoTitle = videos[0].title;
      videoThumbnail = videos[0].thumbnail;
    }

    const AXIOS_DEFAULTS = {
      timeout: 60000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*'
      }
    };

    const tryRequest = async (getter, attempts = 3) => {
      let lastError;
      for (let attempt = 1; attempt <= attempts; attempt++) {
        try { return await getter(); } catch (err) {
          lastError = err;
          if (attempt < attempts) await new Promise(r => setTimeout(r, 1000 * attempt));
        }
      }
      throw lastError;
    };

    const getIzumiVideoByUrl = async (youtubeUrl) => {
      const apiUrl = `https://izumiiiiiiii.dpdns.org/downloader/youtube?url=${encodeURIComponent(youtubeUrl)}&format=720`;
      const res = await tryRequest(() => axios.get(apiUrl, AXIOS_DEFAULTS));
      if (res?.data?.result?.download) return res.data.result;
      throw new Error('Izumi video API returned no download');
    };

    const getOkatsuVideoByUrl = async (youtubeUrl) => {
      const apiUrl = `https://okatsu-rolezapiiz.vercel.app/downloader/ytmp4?url=${encodeURIComponent(youtubeUrl)}`;
      const res = await tryRequest(() => axios.get(apiUrl, AXIOS_DEFAULTS));
      if (res?.data?.result?.mp4) return { download: res.data.result.mp4, title: res.data.result.title };
      throw new Error('Okatsu API returned no mp4');
    };

    try {
      const ytId = (videoUrl.match(/(?:youtu\.be\/|v=)([a-zA-Z0-9_-]{11})/) || [])[1];
      const thumb = videoThumbnail || (ytId ? `https://i.ytimg.com/vi/${ytId}/sddefault.jpg` : undefined);
      const captionTitle = videoTitle || text;
      if (thumb) {
        await conn.sendMessage(m.chat, {
          image: { url: thumb },
          caption: `*${captionTitle}*\n> _🏂searching video data..._`,
        }, { quoted: m });
      }
    } catch (e) { console.error('[VIDEO] Thumbnail Error:', e?.message || e); }

    const urls = videoUrl.match(/(?:https?:\/\/)?(?:youtu\.be\/|(?:www\.|m\.)?youtube\.com\/(?:watch\?v=|v\/|embed\/|shorts\/|playlist\?list=)?)([a-zA-Z0-9_-]{11})/gi);
    if (!urls) return reply('This is not a valid YouTube link!');

    let videoData;
    try { videoData = await getIzumiVideoByUrl(videoUrl); } catch (e1) {
      console.warn('[VIDEO] Izumi failed, trying Okatsu:', e1?.message || e1);
      videoData = await getOkatsuVideoByUrl(videoUrl);
    }

    await conn.sendMessage(m.chat, {
      video: { url: videoData.download },
      mimetype: 'video/mp4',
      fileName: `${videoData.title || videoTitle || 'video'}.mp4`,
      caption: `*${videoData.title || videoTitle || 'Video'}*`,
    }, { quoted: m });

  } catch (error) {
    console.error('[VIDEO] Command Error:', error?.message || error);
    reply('Download failed: ' + (error?.message || 'Unknown error'));
  }
};

eagleplug.command = ['video', 'ytvideo'];
eagleplug.tags = ['media'];
eagleplug.help = ['video <title or youtube link>'];

module.exports = eagleplug;
