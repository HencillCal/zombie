const axios = require('axios');
const yts = require('yt-search');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, q, args, prefix }) => {

    // ── moviesearch ────────────────────────────────────────────────
    if (command === 'moviesearch') {
        if (!q) return reply(S('🎬 Movie Search', [`*Usage:* ${prefix}${command} <movie name>`, `*Example:* ${prefix}${command} avengers`]));
        await reply(S('⏳ Searching...', [`*Query:* ${q}`]));
        try {
            const res = await axios.get(`https://api.brokenvzn.de5.net/api/movie/search?q=${encodeURIComponent(q)}`, { timeout: 20000 });
            const d = res.data?.result;
            if (!d || d.Response === 'False') throw new Error('Not found');
            let msg =
                `╭══〘 *🎬 MOVIE INFO* 〙═⊷\n` +
                `┃❍ *Title:* ${d.Title}\n` +
                `┃❍ *Year:* ${d.Year}\n` +
                `┃❍ *Rated:* ${d.Rated}\n` +
                `┃❍ *Runtime:* ${d.Runtime}\n` +
                `┃❍ *Genre:* ${d.Genre}\n` +
                `┃❍ *Director:* ${d.Director}\n` +
                `┃❍ *Actors:* ${d.Actors}\n` +
                `┃❍ *IMDb:* ⭐ ${d.imdbRating}/10 (${d.imdbVotes} votes)\n` +
                `┃❍ *Box Office:* ${d.BoxOffice || 'N/A'}\n` +
                `┃❍ *Language:* ${d.Language}\n` +
                `┃❍ *Country:* ${d.Country}\n` +
                `┃❍ *Awards:* ${d.Awards}\n` +
                `┃\n┃❍ *Plot:*\n┃${(d.Plot || '').slice(0, 300)}\n` +
                `╰══════════════════⊷`;
            if (d.Poster && d.Poster !== 'N/A') {
                return conn.sendMessage(m.chat, { image: { url: d.Poster }, caption: msg }, { quoted: m });
            }
            return reply(msg);
        } catch (e) {
            return reply(S('❌ Not Found', [`*Query:* ${q}`, `*Tip:* Try exact movie title`]));
        }
    }

    // ── actorsearch ──────────────────────────────────────────────────
    if (command === 'actorsearch') {
        if (!q) return reply(S('🎭 Actor Search', [`*Usage:* ${prefix}actorsearch <name>`, `*Example:* ${prefix}actorsearch will smith`]));
        await reply(S('⏳ Searching...', [`*Actor:* ${q}`]));
        try {
            const res = await axios.get(`https://api.tvmaze.com/search/people?q=${encodeURIComponent(q)}`, { timeout: 15000 });
            const people = res.data;
            if (!people?.length) return reply(S('❌ Not Found', [`*Actor:* ${q}`]));
            const p = people[0].person;
            let msg =
                `╭══〘 *🎭 ACTOR INFO* 〙═⊷\n` +
                `┃❍ *Name:* ${p.name}\n` +
                `┃❍ *Gender:* ${p.gender || 'N/A'}\n` +
                `┃❍ *Birthday:* ${p.birthday || 'N/A'}\n` +
                `┃❍ *Deathday:* ${p.deathday || 'N/A'}\n` +
                `┃❍ *Country:* ${p.country?.name || 'N/A'}\n` +
                `┃❍ *Profile:* ${p.url}\n` +
                `╰══════════════════⊷`;
            if (p.image?.medium) {
                return conn.sendMessage(m.chat, { image: { url: p.image.medium }, caption: msg }, { quoted: m });
            }
            return reply(msg);
        } catch (e) {
            return reply(S('⚠️ Search Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── movietrailer ─────────────────────────────────────────────────
    if (command === 'movietrailer') {
        if (!q) return reply(S('🎞️ Movie Trailer', [`*Usage:* ${prefix}movietrailer <movie name>`, `*Example:* ${prefix}movietrailer avengers endgame`]));
        await reply(S('⏳ Searching Trailer...', [`*Movie:* ${q}`]));
        try {
            const search = await yts(`${q} official trailer`);
            const vid = search.videos?.[0];
            if (!vid) return reply(S('❌ Not Found', [`*Movie:* ${q}`]));
            return reply(
                `╭══〘 *🎞️ MOVIE TRAILER* 〙═⊷\n` +
                `┃❍ *Title:* ${vid.title}\n` +
                `┃❍ *Duration:* ${vid.timestamp}\n` +
                `┃❍ *Views:* ${vid.views?.toLocaleString()}\n` +
                `┃❍ *Channel:* ${vid.author?.name}\n` +
                `┃❍ *URL:* ${vid.url}\n` +
                `╰══════════════════⊷`
            );
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── dramabox / dramaboxsearch ────────────────────────────────────
    if (['dramabox', 'dramaboxsearch'].includes(command)) {
        if (!q) return reply(S('🎭 DramaBox Search', [
            `*Usage:* ${prefix}${command} <drama name>`,
            `*Example:* ${prefix}${command} crash landing on you`,
            `*Platform:* DramaBox | WeTV | Viki`,
        ]));
        await reply(S('⏳ Searching Drama...', [`*Query:* ${q}`]));
        try {
            const res = await axios.get(`https://api.brokenvzn.de5.net/api/movie/search?q=${encodeURIComponent(q + ' drama')}`, { timeout: 20000 });
            const d = res.data?.result;
            if (!d || d.Response === 'False') throw new Error('Not found');
            return reply(S(`🎭 ${d.Title}`, [
                `*Year:* ${d.Year}`,
                `*Genre:* ${d.Genre}`,
                `*Country:* ${d.Country}`,
                `*Language:* ${d.Language}`,
                `*Runtime:* ${d.Runtime}`,
                `*IMDb:* ⭐ ${d.imdbRating}/10`,
                `*Plot:* ${(d.Plot || '').slice(0, 200)}`,
                `🔗 DramaBox: https://dramabox.com/search?q=${encodeURIComponent(q)}`,
            ]));
        } catch {
            return reply(S('🎭 DramaBox', [
                `*Query:* ${q}`,
                `*Watch on:* https://dramabox.com/search?q=${encodeURIComponent(q)}`,
                `*Also try:* https://www.viki.com/explore?q=${encodeURIComponent(q)}`,
                `*WeTV:* https://wetv.vip/en/search?q=${encodeURIComponent(q)}`,
            ]));
        }
    }
};

eagleplug.command = ['moviesearch', 'actorsearch', 'movietrailer', 'dramabox', 'dramaboxsearch'];
eagleplug.tags = ['movies'];
eagleplug.help = ['moviesearch <title>', 'actorsearch <name>', 'movietrailer <title>', 'dramabox <name>'];

module.exports = eagleplug;
