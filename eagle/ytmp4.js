const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, text, args, command, reply, sendBtn, prefix }) => {
    const url = args[0] || text;
    if (!url) return reply(S('🎬 YouTube MP4', [
        `*Usage:* ${prefix}${command} <youtube url>`,
        `*Example:* ${prefix}${command} https://youtu.be/dQw4w9WgXcQ`,
    ]));
    if (!url.includes('youtu')) return reply(S('⚠️ Invalid URL', ['*Reason:* Please provide a valid YouTube URL.']));
    await reply(S('⏳ Downloading...', ['*Status:* Fetching YouTube video...']));
    try {
        const res = await axios.get('https://apiskeith.top/download/ytmp4', { params: { url }, timeout: 60000 });
        const data = res.data;
        if (!data?.status || !data?.result) return reply(S('⚠️ Download Failed', ['*Reason:* Check the URL and try again.']));
        await conn.sendMessage(m.chat, {
            video: { url: data.result },
            caption: '✅ Video downloaded!',
            mimetype: 'video/mp4',
        }, { quoted: m });
        return sendBtn('🎬 YouTube MP4', '✅ Video downloaded successfully!', [
            { id: `${prefix}ytmp3 ${url}`, text: '🎵 Get MP3 Instead' },
            { id: `${prefix}ytmp4`, text: '🔄 Download Another' },
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Channel', url: 'https://t.me/Eagle1591' }) },
        ]);
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['ytmp4'];
eagleplug.command = ['ytmp4', 'ytvid', 'mp4'];
eagleplug.tags = ['downloader'];
module.exports = eagleplug;
