const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, q, prefix, quoted, mime, text }) => {

    // ── lyrics ────────────────────────────────────────────────────────
    if (command === 'lyrics') {
        if (!q) return reply(S('🎵 Lyrics', [`*Usage:* ${prefix}lyrics <song name> - <artist>`, `*Example:* ${prefix}lyrics Shape of You - Ed Sheeran`]));
        await reply(S('⏳ Finding Lyrics...', []));
        try {
            const res = await axios.get('https://some-random-api.com/lyrics', { params: { title: q }, timeout: 30000 });
            const data = res.data;
            if (!data?.lyrics) throw new Error('Lyrics not found');
            const lyrics = data.lyrics.slice(0, 3500);
            const body = `╭══〘 *🎵 LYRICS* 〙═⊷\n┃❍ *Title:* ${data.title || q}\n┃❍ *Artist:* ${data.author || 'Unknown'}\n╰══════════════════\n\n${lyrics}${data.lyrics.length > 3500 ? '\n\n[Truncated...]' : ''}`;
            return conn.sendMessage(m.chat, {
                image: { url: data.thumbnail?.genius || global.thumb },
                caption: body,
            }, { quoted: m });
        } catch (e) {
            return reply(S('⚠️ Lyrics Not Found', [`*Song:* ${q}`, `*Reason:* ${e.message}`, `*Tip:* Try "song - artist" format`]));
        }
    }

    // ── shazam / detectsong / identify ────────────────────────────────
    if (['shazam', 'detectsong', 'identify'].includes(command)) {
        if (!quoted || !/audio|video/.test(mime)) return reply(S('🎵 Shazam', [
            `*Usage:* Reply to an audio/video with ${prefix}${command}`,
            `*Identifies:* Songs playing in the audio`,
        ]));
        await reply(S('🎵 Identifying Song...', ['*Status:* Analyzing audio...']));
        try {
            const media = await quoted.download();
            const base64 = media.toString('base64');
            const res = await axios.post('https://apiskeith.top/tools/shazam', { audio: base64 }, { timeout: 60000 });
            const data = res.data?.result || res.data;
            if (!data?.title) throw new Error('Song not identified');
            return reply(S('🎵 Song Identified', [
                `*Title:* ${data.title}`,
                `*Artist:* ${data.artist || 'Unknown'}`,
                `*Album:* ${data.album || 'N/A'}`,
                `*Genre:* ${data.genre || 'N/A'}`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Not Identified', [`*Reason:* ${e.message}`, `*Tip:* Audio must contain recognizable music`]));
        }
    }

    // ── spotifysearch ─────────────────────────────────────────────────
    if (command === 'spotifysearch') {
        if (!q) return reply(S('🎵 Spotify Search', [`*Usage:* ${prefix}spotifysearch <song name>`]));
        await reply(S('⏳ Searching Spotify...', []));
        try {
            const res = await axios.get('https://apiskeith.top/search/spotify', { params: { q }, timeout: 30000 });
            const results = res.data?.result || res.data?.results || [];
            if (!results.length) throw new Error('No results found');
            const list = results.slice(0, 5).map((r, i) => `┃❍ *${i+1}.* ${r.name} — ${r.artists || r.artist || 'Unknown'} [${r.duration || '?'}]`).join('\n');
            return reply(`╭══〘 *🎵 SPOTIFY SEARCH* 〙═⊷\n┃❍ *Query:* ${q}\n${list}\n╰══════════════════`);
        } catch (e) {
            return reply(S('⚠️ Not Found', [`*Query:* ${q}`, `*Reason:* ${e.message}`]));
        }
    }

    // ── mediafire / mfdl ─────────────────────────────────────────────
    if (['mediafire', 'mfdl', 'mf'].includes(command)) {
        if (!q || !q.includes('mediafire')) return reply(S('📦 MediaFire Downloader', [`*Usage:* ${prefix}${command} <mediafire link>`]));
        await reply(S('⏳ Fetching...', ['*Status:* Getting download link...']));
        try {
            const res = await axios.get('https://apiskeith.top/download/mediafire', { params: { url: q }, timeout: 30000 });
            const data = res.data?.result || res.data;
            const dlUrl = data?.download_url || data?.url || data?.link;
            if (!dlUrl) throw new Error('Download link not found');
            return reply(S('📦 MediaFire', [
                `*File:* ${data?.filename || 'Unknown'}`,
                `*Size:* ${data?.size || 'Unknown'}`,
                `*Download:* ${dlUrl}`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── wallpaper / wp ────────────────────────────────────────────────
    if (['wallpaper', 'wp'].includes(command)) {
        if (!q) return reply(S('🖼️ Wallpaper', [`*Usage:* ${prefix}${command} <search term>`, `*Example:* ${prefix}wallpaper nature 4K`]));
        await reply(S('⏳ Finding Wallpaper...', []));
        try {
            const res = await axios.get('https://apiskeith.top/search/wallpaper', { params: { q }, timeout: 30000 });
            const results = res.data?.result || res.data?.results || [res.data];
            const wallpaper = Array.isArray(results) ? results[Math.floor(Math.random() * Math.min(results.length, 5))] : results;
            const imgUrl = wallpaper?.url || wallpaper?.image || wallpaper?.link || wallpaper;
            if (!imgUrl || typeof imgUrl !== 'string') throw new Error('No wallpaper found');
            await conn.sendMessage(m.chat, {
                image: { url: imgUrl },
                caption: S('🖼️ Wallpaper', [`*Search:* ${q}`, `*Tip:* Tap and hold to save`]),
            }, { quoted: m });
        } catch (e) {
            return reply(S('⚠️ Not Found', [`*Search:* ${q}`, `*Reason:* ${e.message}`]));
        }
    }

    // ── tgsticker / tgs ───────────────────────────────────────────────
    if (['tgsticker', 'tgs'].includes(command)) {
        if (!q) return reply(S('🎭 Telegram Sticker', [`*Usage:* ${prefix}${command} <search term>`]));
        await reply(S('⏳ Searching...', []));
        try {
            const res = await axios.get('https://apiskeith.top/search/tgsticker', { params: { q }, timeout: 30000 });
            const url = res.data?.result?.url || res.data?.url;
            if (!url) throw new Error('No sticker found');
            await conn.sendMessage(m.chat, { image: { url }, caption: S('🎭 Telegram Sticker', [`*Search:* ${q}`]) }, { quoted: m });
        } catch (e) {
            return reply(S('⚠️ Not Found', [`*Search:* ${q}`, `*Reason:* ${e.message}`]));
        }
    }

    // ── tiktoksearch / tiktoktrend / tttrend ──────────────────────────
    if (['tiktoksearch', 'tiktoktrend', 'tttrend', 'tiktoktrending', 'ttrend'].includes(command)) {
        await reply(S('⏳ Fetching TikTok...', []));
        try {
            const isSearch = command === 'tiktoksearch';
            const endpoint = isSearch ? 'https://apiskeith.top/search/tiktok' : 'https://apiskeith.top/search/tiktoktrend';
            const res = await axios.get(endpoint, { params: isSearch ? { q } : {}, timeout: 30000 });
            const results = res.data?.result || res.data?.results || [];
            if (!results.length) throw new Error('No results found');
            const list = results.slice(0, 5).map((r, i) => `┃❍ *${i+1}.* ${r.title || r.desc || 'No title'} | ${r.plays || r.views || '?'} views`).join('\n');
            return reply(`╭══〘 *🎵 TIKTOK ${isSearch ? 'SEARCH' : 'TRENDING'}* 〙═⊷\n${list}\n╰══════════════════`);
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }
};

eagleplug.help = ['lyrics'];
eagleplug.tags = ['media'];
eagleplug.command = ['lyrics', 'shazam', 'detectsong', 'identify', 'spotifysearch', 'mediafire', 'mfdl', 'mf', 'wallpaper', 'wp', 'tgsticker', 'tgs', 'tiktoksearch', 'tiktoktrend', 'tttrend', 'tiktoktrending', 'ttrend'];
module.exports = eagleplug;
