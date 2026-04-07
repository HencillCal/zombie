const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, text, command, prefix }) => {
    if (!text) return reply(S('📌 Pinterest Downloader', [`*Usage:* ${prefix}${command} <pinterest url>`]));
    await reply(S('⏳ Downloading...', ['*Status:* Fetching from Pinterest...']));
    try {
        const res = await axios.get('https://apiskeith.top/download/pinterest', { params: { url: text }, timeout: 30000 });
        const data = res.data;
        if (!data?.status || !data?.result) return reply(S('⚠️ Download Failed', ['*Reason:* Invalid URL or no media found.']));
        const url = typeof data.result === 'string' ? data.result : data.result?.url || data.result?.image;
        if (!url) return reply(S('⚠️ No Media', ['*Reason:* No downloadable media found.']));
        const isVideo = url.includes('.mp4') || url.includes('video');
        await conn.sendMessage(m.chat, {
            [isVideo ? 'video' : 'image']: { url },
            caption: S('📌 Pinterest Download', ['*Status:* ✅ Downloaded successfully']),
        }, { quoted: m });
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['pinterestdl'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['pinterestdl', 'pinterest'];
module.exports = eagleplug;
