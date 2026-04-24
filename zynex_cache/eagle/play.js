const axios = require('axios');
const fs = require('fs');
const path = require('path');
const yts = require('yt-search');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { command, prefix, reply, text, conn }) => {
    const tempDir = path.join(__dirname, 'temp');
    if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);
    if (!text) return reply(S('🎵 Song Downloader', [
        `*Usage:* ${prefix}${command} <song name>`,
        `*Example:* ${prefix}${command} Not Like Us`,
    ]));
    if (text.length > 100) return reply(S('⚠️ Too Long', ['*Reason:* Song name must be under 100 characters.']));
    try {
        const searchResult = await yts(`${text} official`);
        const video = searchResult.videos[0];
        if (!video) return reply(S('⚠️ Not Found', [`*Query:* ${text}`, `*Reason:* No results found, try another search.`]));
        await reply(S('⏳ Downloading...', [`*Song:* ${video.title}`, `*Duration:* ${video.timestamp}`]));
        const apiUrl = `https://api.privatezia.biz.id/api/downloader/ytmp3?url=${encodeURIComponent(video.url)}`;
        const response = await axios.get(apiUrl);
        const apiData = response.data;
        if (!apiData.status || !apiData.result?.downloadUrl) throw new Error('API failed to process the video');
        const timestamp = Date.now();
        const filePath = path.join(tempDir, `song_${timestamp}.mp3`);
        const audioResponse = await axios({ method: 'get', url: apiData.result.downloadUrl, responseType: 'stream', timeout: 600000 });
        const writer = fs.createWriteStream(filePath);
        audioResponse.data.pipe(writer);
        await new Promise((resolve, reject) => { writer.on('finish', resolve); writer.on('error', reject); });
        if (!fs.existsSync(filePath) || fs.statSync(filePath).size === 0) throw new Error('Download failed or file is empty');
        await conn.sendMessage(m.chat, {
            audio: { url: filePath },
            mimetype: 'audio/mpeg',
            fileName: `${(apiData.result.title || video.title).substring(0, 100)}.mp3`,
            contextInfo: {
                externalAdReply: {
                    title: apiData.result.title || video.title,
                    body: `${video.author?.name || 'Unknown'} | ${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'}`,
                    thumbnailUrl: apiData.result.thumbnail || video.thumbnail,
                    sourceUrl: video.url,
                    mediaType: 1,
                    renderLargerThumbnail: true,
                },
            },
        }, { quoted: m });
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch (error) {
        return reply(S('⚠️ Download Failed', [`*Reason:* ${error.message}`, `*Tip:* Try another song name.`]));
    }
};

eagleplug.help = ['song'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['song'];
module.exports = eagleplug;
