const axios = require('axios');

let eagleplug = async (m, { conn, text, args, command, reply, prefix }) => {
    const url = args[0] || text;
    if (!url) return reply(`🎬 *YouTube MP4 Downloader*\nUsage: ${prefix}${command} <youtube url>\n\nExample: ${prefix}${command} https://youtu.be/dQw4w9WgXcQ`);
    if (!url.includes('youtu')) return reply('❌ Please provide a valid YouTube URL.');

    await reply('⏳ Downloading video from YouTube...');
    try {
        const res = await axios.get('https://apiskeith.top/download/ytmp4', { params: { url }, timeout: 60000 });
        const data = res.data;
        if (!data?.status || !data?.result) return reply('⚠️ Failed to download. Check the URL and try again.');
        const downloadURL = data.result;
        await conn.sendMessage(m.chat, {
            video: { url: downloadURL },
            caption: `🎬 YouTube Video\n\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`,
            mimetype: 'video/mp4'
        }, { quoted: m });
    } catch (e) {
        return reply(`⚠️ Error: ${e.message}`);
    }
};

eagleplug.help = ['ytmp4'];
eagleplug.command = ['ytmp4', 'ytvid', 'mp4'];
eagleplug.tags = ['downloader'];
module.exports = eagleplug;
