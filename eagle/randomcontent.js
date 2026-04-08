const axios = require('axios');
const yts = require('yt-search');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, prefix }) => {

    // ── inspirobot ───────────────────────────────────────────────────
    if (command === 'inspirobot') {
        await reply(S('⏳ Generating Inspiration...', []));
        try {
            const res = await axios.get('https://inspirobot.me/api?generate=true', { timeout: 15000, responseType: 'text' });
            const imgUrl = res.data?.trim();
            if (!imgUrl || !imgUrl.startsWith('http')) throw new Error('No image URL');
            return conn.sendMessage(m.chat, {
                image: { url: imgUrl },
                caption: `🤖 *InspiroBot*\n_An AI dedicated to generating inspirational quotes_\n\n> 𝗭𝗬𝗡𝗘𝗫-𝗠𝗗`,
            }, { quoted: m });
        } catch (e) {
            return reply(S('⚠️ InspiroBot Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── randomvideo ──────────────────────────────────────────────────
    if (command === 'randomvideo') {
        await reply(S('⏳ Finding Random Video...', []));
        const topics = ['funny viral 2024', 'amazing world record', 'satisfying compilation', 'incredible nature', 'life hacks tips', 'mind blowing facts', 'unexpected moments caught on camera', 'animals doing funny things'];
        const topic = topics[Math.floor(Math.random() * topics.length)];
        try {
            const results = await yts(topic);
            const videos = results.videos?.filter(v => v.seconds < 600);
            if (!videos?.length) throw new Error('No videos found');
            const vid = videos[Math.floor(Math.random() * Math.min(5, videos.length))];
            return reply(
                `╭══〘 *🎲 RANDOM VIDEO* 〙═⊷\n` +
                `┃❍ *Title:* ${vid.title}\n` +
                `┃❍ *Duration:* ${vid.timestamp}\n` +
                `┃❍ *Views:* ${vid.views?.toLocaleString()}\n` +
                `┃❍ *Channel:* ${vid.author?.name}\n` +
                `┃❍ *URL:* ${vid.url}\n` +
                `┃❍ _Topic: ${topic}_\n` +
                `╰══════════════════⊷`
            );
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── ncsmusic ─────────────────────────────────────────────────────
    if (command === 'ncsmusic') {
        await reply(S('⏳ Finding NCS Track...', []));
        const genres = ['NCS release', 'NCS gaming music', 'NCS chill music', 'NCS EDM', 'NCS trap music', 'NCS future bass'];
        const genre = genres[Math.floor(Math.random() * genres.length)];
        try {
            const results = await yts({ query: genre, category: 'music' });
            const tracks = results.videos?.filter(v => v.seconds < 400);
            if (!tracks?.length) throw new Error('No tracks found');
            const track = tracks[Math.floor(Math.random() * Math.min(5, tracks.length))];
            return reply(
                `╭══〘 *🎵 NCS MUSIC* 〙═⊷\n` +
                `┃❍ *Title:* ${track.title}\n` +
                `┃❍ *Duration:* ${track.timestamp}\n` +
                `┃❍ *Channel:* ${track.author?.name}\n` +
                `┃❍ *URL:* ${track.url}\n` +
                `┃❍ *Note:* No Copyright Sounds — Free to use\n` +
                `┃❍ *NCS:* https://ncs.io\n` +
                `╰══════════════════⊷`
            );
        } catch (e) {
            return reply(S('⚠️ Failed', [
                `*Reason:* ${e.message}`,
                `*NCS Website:* https://ncs.io`,
                `*NCS YouTube:* https://youtube.com/@NoCopyrightSounds`,
            ]));
        }
    }
};

eagleplug.command = ['randomvideo', 'ncsmusic', 'inspirobot'];
eagleplug.tags = ['random'];
eagleplug.help = ['randomvideo', 'ncsmusic', 'inspirobot'];

module.exports = eagleplug;
