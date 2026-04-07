const axios = require('axios');

let eagleplug = async (m, { text, reply, conn, prefix, command }) => {
    if (!text) return reply(`🎵 *TikTok Downloader*\nUsage: ${prefix}${command} <tiktok url>`);
    if (!text.includes('tiktok') && !text.includes('vm.tiktok') && !text.includes('vt.tiktok')) return reply('❌ Please provide a valid TikTok link!');

    await reply('⏳ Downloading from TikTok...');
    try {
        const res = await axios.get('https://apiskeith.top/download/tiktokdl', { params: { url: text }, timeout: 30000 });
        const data = res.data;
        if (!data?.status) return reply('⚠️ TikTok download failed, try again.');
        const result = data.result;

        if (!result) return reply('⚠️ No media found for this TikTok link.');

        const videoUrl = typeof result === 'string' ? result : result.video || result.play || result.url;
        const audioUrl = result.music || result.audio || null;
        const title = result.title || result.caption || `Downloaded by ${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'}`;

        if (videoUrl) {
            await conn.sendMessage(m.chat, {
                video: { url: videoUrl },
                caption: `🎵 *${title}*\n\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`
            }, { quoted: m });
        }
        if (audioUrl && command !== 'tt') {
            await conn.sendMessage(m.chat, { audio: { url: audioUrl }, mimetype: 'audio/mp4' }, { quoted: null });
        }
        if (!videoUrl && !audioUrl) {
            return reply('⚠️ No downloadable media found. The video might be private or unavailable.');
        }
    } catch (e) {
        return reply(`⚠️ Error: ${e.message}`);
    }
};

eagleplug.help = ['tt'];
eagleplug.tags = ['tiktok'];
eagleplug.command = ['tt', 'tiktok', 'tiktokdl'];
module.exports = eagleplug;
