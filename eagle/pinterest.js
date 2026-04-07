const axios = require('axios');

let eagleplug = async (m, { conn, reply, text, command, prefix }) => {
    if (!text) return reply(`📌 *Pinterest Downloader*\nUsage: ${prefix}${command} <pinterest url>`);
    await reply('⏳ Downloading from Pinterest...');
    try {
        const res = await axios.get('https://apiskeith.top/download/pinterest', { params: { url: text }, timeout: 30000 });
        const data = res.data;
        if (!data?.status || !data?.result) return reply('⚠️ Could not download. Check the URL and try again.');
        const url = typeof data.result === 'string' ? data.result : data.result?.url || data.result?.image;
        if (!url) return reply('⚠️ No media found.');
        const isVideo = url.includes('.mp4') || url.includes('video');
        if (isVideo) {
            await conn.sendMessage(m.chat, { video: { url }, caption: '📌 Downloaded from Pinterest\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_' }, { quoted: m });
        } else {
            await conn.sendMessage(m.chat, { image: { url }, caption: '📌 Downloaded from Pinterest\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_' }, { quoted: m });
        }
    } catch (e) {
        return reply(`⚠️ Error: ${e.message}`);
    }
};

eagleplug.help = ['pinterestdl'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['pinterestdl', 'pinterest', 'pin'];
module.exports = eagleplug;
