const axios = require('axios');

let eagleplug = async (m, { conn, reply, text, command, prefix }) => {
    if (!text) return reply(`🐦 *Twitter/X Downloader*\nUsage: ${prefix}${command} <tweet url>`);
    await reply('⏳ Downloading from Twitter/X...');
    try {
        const res = await axios.get('https://apiskeith.top/download/twitter', { params: { url: text }, timeout: 30000 });
        const data = res.data;
        if (!data?.status || !data?.result) return reply('⚠️ Could not download. Make sure the URL is valid and the tweet has media.');
        const url = typeof data.result === 'string' ? data.result : data.result?.url || data.result?.video || data.result?.image;
        if (!url) return reply('⚠️ No media found in this tweet.');
        const isVideo = url.includes('.mp4') || url.includes('video');
        if (isVideo) {
            await conn.sendMessage(m.chat, { video: { url }, caption: '🐦 Downloaded from Twitter/X\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_' }, { quoted: m });
        } else {
            await conn.sendMessage(m.chat, { image: { url }, caption: '🐦 Downloaded from Twitter/X\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_' }, { quoted: m });
        }
    } catch (e) {
        return reply(`⚠️ Error: ${e.message}`);
    }
};

eagleplug.help = ['twitterdl'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['twitterdl', 'twitter', 'xdl'];
module.exports = eagleplug;
