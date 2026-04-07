const axios = require('axios');
const yts = require('yt-search');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, text, prefix }) => {
    if (!text) return reply(S('🎵 Play (Document)', [`*Usage:* .playdoc <song name>`]));
    try {
        const search = await yts(text);
        const video = search.all?.[0];
        if (!video) return reply(S('⚠️ No Results', [`*Query:* ${text}`]));
        await reply(S('⬇️ Downloading...', [`*Song:* ${video.title}`]));
        const apiUrl = `https://apiskeith.top/download/ytmp3?url=${encodeURIComponent(video.url)}`;
        const { data } = await axios.get(apiUrl, { timeout: 60000 });
        if (!data?.status || !data?.result) return reply(S('⚠️ Download Failed', ['*Reason:* API failed to fetch audio.']));
        const title = video.title.replace(/[^a-zA-Z0-9 ]/g, '');
        return conn.sendMessage(m.chat, {
            document: { url: data.result },
            mimetype: 'audio/mpeg',
            caption: S('🎵 Audio', [`*Title:* ${video.title}`, `*Duration:* ${video.timestamp}`]),
            fileName: `${title}.mp3`,
        }, { quoted: m });
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['playdoc'];
eagleplug.tags = ['media'];
eagleplug.command = ['playdoc', 'dlsong'];
module.exports = eagleplug;
