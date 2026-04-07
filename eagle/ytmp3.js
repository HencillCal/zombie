const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, text, args, command, reply, prefix }) => {
    const url = args[0] || text;
    if (!url) return reply(S('🎵 YouTube MP3', [
        `*Usage:* ${prefix}${command} <youtube url>`,
        `*Example:* ${prefix}${command} https://youtu.be/dQw4w9WgXcQ`,
    ]));
    if (!url.includes('youtu')) return reply(S('⚠️ Invalid URL', ['*Reason:* Please provide a valid YouTube URL.']));
    await reply(S('⏳ Downloading...', ['*Status:* Fetching YouTube audio...']));
    try {
        const res = await axios.get('https://apiskeith.top/download/ytmp3', { params: { url }, timeout: 60000 });
        const data = res.data;
        if (!data?.status || !data?.result) return reply(S('⚠️ Download Failed', ['*Reason:* Check the URL and try again.']));
        await conn.sendMessage(m.chat, {
            audio: { url: data.result },
            mimetype: 'audio/mpeg',
            fileName: 'audio.mp3',
        }, { quoted: m });
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['ytmp3'];
eagleplug.command = ['ytmp3', 'mp3', 'ytsong'];
eagleplug.tags = ['downloader'];
module.exports = eagleplug;
