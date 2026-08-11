const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, text, command, prefix }) => {
    if (!text) return reply(S('🐦 Twitter/X Downloader', [`*Usage:* ${prefix}${command} <tweet url>`]));
    await reply(S('⏳ Downloading...', ['*Status:* Fetching from Twitter/X...']));
    try {
        const res = await axios.get('https://api.brokenvzn.de5.net/api/download/twitter', { params: { url: text }, timeout: 30000 });
        const data = res.data;
        if (!data?.status || !data?.result) return reply(S('⚠️ Download Failed', ['*Reason:* Invalid URL or no media found.']));
        const url = typeof data.result === 'string' ? data.result : data.result?.url || data.result?.video || data.result?.image;
        if (!url) return reply(S('⚠️ No Media', ['*Reason:* No downloadable media in this tweet.']));
        const isVideo = url.includes('.mp4') || url.includes('video');
        await conn.sendMessage(m.chat, {
            [isVideo ? 'video' : 'image']: { url },
            caption: S('🐦 Twitter/X Download', ['*Status:* ✅ Downloaded successfully']),
        }, { quoted: m });
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['twitterdl'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['twitterdl', 'twitter', 'xdl'];
module.exports = eagleplug;
