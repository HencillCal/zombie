const axios = require('axios');
const { S } = require('../library/lib/style');

const TT_APIS = [
    async (url) => {
        const res = await axios.get('https://apiskeith.top/download/tiktokdl', { params: { url }, timeout: 30000 });
        if (!res.data?.status) throw new Error('API returned failure status');
        return res.data.result;
    },
    async (url) => {
        const res = await axios.get('https://api.tiklydown.eu.org/api/download', { params: { url }, timeout: 30000 });
        if (!res.data?.video) throw new Error('No video in response');
        return {
            video: res.data.video?.noWatermark || res.data.video?.cover,
            music: res.data.music?.play_url || null,
            title: res.data.title || '',
        };
    },
];

let eagleplug = async (m, { text, reply, conn, prefix, command }) => {
    if (!text) return reply(S('🎵 TikTok Downloader', [
        `*Usage:* ${prefix}${command} <tiktok url>`,
        `*Commands:* ${prefix}tt (video only), ${prefix}ttaudio (audio only)`,
    ]));
    if (!text.includes('tiktok') && !text.includes('vm.tiktok') && !text.includes('vt.tiktok')) {
        return reply(S('⚠️ Invalid URL', ['*Reason:* Please provide a valid TikTok link!']));
    }

    await reply(S('⏳ Downloading...', ['*Status:* Fetching from TikTok...']));

    let result = null;
    let lastError = null;
    for (const apiFn of TT_APIS) {
        try {
            result = await apiFn(text);
            break;
        } catch (e) {
            lastError = e;
        }
    }

    if (!result) {
        return reply(S('⚠️ Download Failed', [
            `*Reason:* All TikTok APIs failed — ${lastError?.message || 'unknown error'}`,
            `*Tip:* Make sure the video is public and the link is valid`,
        ]));
    }

    const videoUrl = typeof result === 'string' ? result : result.video || result.play || result.url;
    const audioUrl = result.music || result.audio || null;
    const title    = result.title || result.caption || `Downloaded by ${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'}`;

    if (!videoUrl && !audioUrl) {
        return reply(S('⚠️ No Media', ['*Reason:* Video may be private or unavailable.']));
    }

    if ((command === 'ttaudio' || command === 'tiktokmp3') && audioUrl) {
        return conn.sendMessage(m.chat, { audio: { url: audioUrl }, mimetype: 'audio/mp4' }, { quoted: m });
    }

    if (videoUrl) {
        await conn.sendMessage(m.chat, {
            video: { url: videoUrl },
            caption: S('🎵 TikTok Download', [
                `*Title:* ${title}`,
                `*Status:* ✅ Downloaded successfully`,
                ...(audioUrl ? [`*Tip:* Use ${prefix}ttaudio <url> for audio only`] : []),
            ]),
        }, { quoted: m });
    } else if (audioUrl) {
        await conn.sendMessage(m.chat, { audio: { url: audioUrl }, mimetype: 'audio/mp4' }, { quoted: m });
    }
};

eagleplug.help = ['tt'];
eagleplug.tags = ['tiktok'];
eagleplug.command = ['tt', 'tiktok', 'tiktokdl', 'ttaudio', 'tiktokmp3'];
module.exports = eagleplug;
