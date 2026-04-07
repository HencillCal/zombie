const axios = require('axios');
const yts = require('yt-search');
const { S } = require('../library/lib/style');

async function tryRequest(getter, attempts = 3) {
    let lastError;
    for (let i = 1; i <= attempts; i++) {
        try { return await getter(); } catch (e) {
            lastError = e;
            if (i < attempts) await new Promise(r => setTimeout(r, 1000 * i));
        }
    }
    throw lastError;
}

let eagleplug = async (m, { conn, reply, sendBtn, text, prefix }) => {
    if (!text) return reply(S('🎬 YouTube Video', ['*Usage:* .video <youtube url or title>']));
    try {
        let videoUrl = text, videoTitle = '', videoThumb = '';
        if (!text.startsWith('http')) {
            const { videos } = await yts(text);
            if (!videos?.length) return reply(S('⚠️ No Results', [`*Query:* ${text}`]));
            videoUrl = videos[0].url;
            videoTitle = videos[0].title;
            videoThumb = videos[0].thumbnail;
        }
        const isYT = /(?:youtu\.be\/|v=|youtube\.com\/(?:watch\?v=|v\/|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/i.test(videoUrl);
        if (!isYT) return reply(S('⚠️ Invalid URL', ['*Reason:* Please provide a valid YouTube link.']));
        const ytId = (videoUrl.match(/(?:youtu\.be\/|v=)([a-zA-Z0-9_-]{11})/) || [])[1];
        const thumb = videoThumb || (ytId ? `https://i.ytimg.com/vi/${ytId}/sddefault.jpg` : null);
        if (thumb) {
            await conn.sendMessage(m.chat, { image: { url: thumb }, caption: `*${videoTitle || text}*\n> _⏳ Fetching video..._` }, { quoted: m });
        }
        const apiUrl = `https://izumiiiiiiii.dpdns.org/downloader/youtube?url=${encodeURIComponent(videoUrl)}&format=720`;
        const res = await tryRequest(() => axios.get(apiUrl, { timeout: 60000, headers: { 'User-Agent': 'Mozilla/5.0' } }));
        const videoData = res?.data?.result;
        if (!videoData?.download) return reply(S('⚠️ Download Error', ['*Reason:* Could not extract video.']));
        await conn.sendMessage(m.chat, {
            video: { url: videoData.download },
            mimetype: 'video/mp4',
            fileName: `${videoData.title || videoTitle || 'video'}.mp4`,
            caption: `*${videoData.title || videoTitle || 'Video'}*`,
        }, { quoted: m });
        return sendBtn('🎬 YouTube Video', '✅ Video ready!', [
            { id: `${prefix}ytmp3 ${videoUrl}`, text: '🎵 Get Audio Only' },
            { id: `${prefix}video`, text: '🔄 Download Another' },
        ]);
    } catch (e) {
        return reply(S('⚠️ Download Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['video'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['video', 'ytvid'];
module.exports = eagleplug;
