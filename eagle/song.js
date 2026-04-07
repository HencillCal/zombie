const axios = require('axios');
const yts = require('yt-search');
const fs = require('fs');
const path = require('path');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, text, conn, prefix, command }) => {
    if (!text) return reply(S('🎵 Music Downloader', [
        `*Usage:* ${prefix}${command} <song name or YouTube link>`,
        `*Example:* ${prefix}${command} Shape of You`,
    ]));
    try {
        let video;
        if (text.includes('youtube.com') || text.includes('youtu.be')) {
            video = { url: text, title: text, thumbnail: '', timestamp: 'N/A', author: { name: '' } };
        } else {
            const search = await yts(text);
            if (!search?.videos?.length) return reply(S('⚠️ No Results', [`*Query:* ${text}`]));
            video = search.videos[0];
        }
        await conn.sendMessage(m.chat, {
            image: { url: video.thumbnail },
            caption: S('🎵 Downloading...', [
                `*Title:* ${video.title || 'Unknown'}`,
                `*Duration:* ${video.timestamp || 'Unknown'}`,
                `*Status:* ⏳ Please wait...`,
            ]),
        }, { quoted: m });
        const apiUrl = `https://api.privatezia.biz.id/api/downloader/ytmp3?url=${encodeURIComponent(video.url)}`;
        const res = await axios.get(apiUrl, { timeout: 30000 });
        if (!res.data?.status || !res.data.result?.downloadUrl) throw new Error('PrivateZia API failed to return a valid download link.');
        const downloadUrl = res.data.result.downloadUrl;
        const title = (video.title || 'song').replace(/[^a-zA-Z0-9 ]/g, '');
        const outputFile = path.join(__dirname, `${title}.mp3`);
        const audioRes = await axios({ url: downloadUrl, method: 'GET', responseType: 'stream' });
        await new Promise((resolve, reject) => {
            const writeStream = fs.createWriteStream(outputFile);
            audioRes.data.pipe(writeStream);
            writeStream.on('finish', resolve);
            writeStream.on('error', reject);
        });
        await conn.sendMessage(m.chat, {
            audio: { url: outputFile },
            mimetype: 'audio/mpeg',
            ptt: false,
            fileName: `${title}.mp3`,
            contextInfo: {
                externalAdReply: {
                    title: video.title,
                    body: video.author?.name || '',
                    thumbnailUrl: video.thumbnail,
                    mediaType: 1,
                    renderLargerThumbnail: true,
                    sourceUrl: video.url,
                },
            },
        }, { quoted: m });
        if (fs.existsSync(outputFile)) fs.unlinkSync(outputFile);
    } catch (err) {
        reply(S('⚠️ Download Failed', [`*Reason:* ${err.message}`]));
    }
};

eagleplug.help = ['play'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['play'];
module.exports = eagleplug;
