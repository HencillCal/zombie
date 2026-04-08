const axios = require('axios');

const BASE = 'https://moviemax.ostyado.space/api/moviemax';
const HEADERS = { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' };
const get = (url) => axios.get(url, { headers: HEADERS, timeout: 20000 }).then(r => r.data);

// ── collect all subjects from homepage operating list + banner ────────────────
const homepageSubjects = async () => {
    const hp = await get(`${BASE}/homepage`);
    const ops = hp?.result?.data?.operatingList || [];
    const all = [];
    for (const op of ops) {
        if (op.subjects?.length) all.push(...op.subjects);
        if (op.banner?.items?.length) {
            for (const it of op.banner.items) {
                if (it.subject) all.push(it.subject);
            }
        }
    }
    return all;
};

// ── helpers ──────────────────────────────────────────────────────────────────
const stars = (val) => {
    const n = parseFloat(val) || 0;
    const full = Math.round(n / 2);
    return '⭐'.repeat(full) + '☆'.repeat(5 - full) + ` (${val || 'N/A'}/10)`;
};

const formatInfo = (s) => {
    const lines = [
        `╭══〘 *MOVIEMAX* 〙═⊷`,
        `┃🎬 *${s.title || 'Unknown'}*`,
        s.genre     ? `┃📂 *Genre:* ${s.genre}` : null,
        s.countryName ? `┃🌍 *Country:* ${s.countryName}` : null,
        s.releaseDate ? `┃📅 *Released:* ${s.releaseDate}` : null,
        s.season && s.season > 0 ? `┃📺 *Seasons:* ${s.season}` : null,
        s.imdbRatingValue ? `┃${stars(s.imdbRatingValue)}` : null,
        s.subtitles ? `┃💬 *Subs:* ${s.subtitles.split(',').slice(0, 5).join(', ')}${s.subtitles.split(',').length > 5 ? '…' : ''}` : null,
        s.description?.trim() ? `┃\n┃📝 ${s.description.trim().slice(0, 300)}` : null,
        `╰══════════════════⊷`,
    ];
    return lines.filter(Boolean).join('\n');
};

// ── find best matching subject across all sources ─────────────────────────────
const findMovie = async (query) => {
    const q = query.toLowerCase().trim();

    const [searchData, trendingData, hpMovies] = await Promise.all([
        get(`${BASE}/search?q=${encodeURIComponent(query)}`),
        get(`${BASE}/trending`),
        homepageSubjects(),
    ]);

    const suggestions = (searchData?.result?.data?.items || []).map(i => i.word).filter(Boolean);
    const trending    = trendingData?.result?.data?.subjectList || [];
    const all         = [...trending, ...hpMovies];

    // deduplicate by subjectId
    const seen = new Set();
    const pool = all.filter(m => {
        if (!m?.subjectId || seen.has(m.subjectId)) return false;
        seen.add(m.subjectId);
        return true;
    });

    const match = (m) => m.title?.toLowerCase();
    let hit = pool.find(m => match(m) === q);
    if (!hit) hit = pool.find(m => match(m)?.includes(q));
    if (!hit) {
        for (const sug of suggestions) {
            const sl = sug.toLowerCase();
            hit = pool.find(m => match(m) === sl || match(m)?.includes(sl));
            if (hit) break;
        }
    }

    return { hit, suggestions, pool };
};

// ── main plugin ───────────────────────────────────────────────────────────────
let eagleplug = async (m, { text, command, reply, conn, prefix }) => {
    try {
        // ── TRENDING command ───────────────────────────────────────────────────
        if (command === 'trending' || command === 'movietrend' || command === 'movietrending') {
            await reply('⏳ Fetching trending movies...');
            const data = await get(`${BASE}/trending`);
            const list = (data?.result?.data?.subjectList || []).slice(0, 8);
            if (!list.length) return reply('❌ No trending movies found.');

            for (let i = 0; i < list.length; i++) {
                const s = list[i];
                const caption =
                    `*#${i + 1} — ${s.title}*\n` +
                    `📂 ${s.genre || 'N/A'} • 🌍 ${s.countryName || 'N/A'}\n` +
                    `⭐ IMDB: ${s.imdbRatingValue || 'N/A'}/10\n` +
                    `📅 ${s.releaseDate || 'N/A'}\n` +
                    (s.description?.trim() ? `\n📝 ${s.description.trim().slice(0, 120)}…` : '') +
                    `\n\n> 🔍 Use *${prefix}movie ${s.title}* for full info & trailer`;

                if (s.cover?.url) {
                    await conn.sendMessage(m.chat, {
                        image: { url: s.cover.url },
                        caption,
                    }, { quoted: m });
                } else {
                    await reply(caption);
                }
                await new Promise(r => setTimeout(r, 600));
            }
            return;
        }

        // ── MOVIE INFO command ─────────────────────────────────────────────────
        if (!text) return reply(
            `╭══〘 *MOVIEMAX* 〙═⊷\n` +
            `┃🎬 Movie discovery & trailer previews\n` +
            `┃📡 Powered by moviemax.ostyado.space\n` +
            `╰══════════════════⊷\n\n` +
            `*Commands:*\n` +
            `• ${prefix}movie <title>   — search & show movie info + trailer\n` +
            `• ${prefix}trending        — show top 8 trending movies\n\n` +
            `*Examples:*\n` +
            `${prefix}movie one piece\n` +
            `${prefix}movie avengers endgame\n` +
            `${prefix}trending`
        );

        await reply(`⏳ Searching MovieMax for *${text}*...`);

        const { hit, suggestions } = await findMovie(text);

        // ── Not found — show suggestion list ──────────────────────────────────
        if (!hit) {
            const topSugs = suggestions.slice(0, 7);
            if (!topSugs.length) return reply(`❌ No results found for *${text}*.\n\nTry: *${prefix}trending* to browse available movies.`);
            return reply(
                `╭══〘 *MOVIEMAX SUGGESTIONS* 〙═⊷\n` +
                `┃🔍 Showing results for: *${text}*\n` +
                `┃\n` +
                topSugs.map((s, i) => `┃${i + 1}. ${s}`).join('\n') + '\n' +
                `╰══════════════════⊷\n\n` +
                `Try a specific title e.g:\n*${prefix}movie ${topSugs[0]}*`
            );
        }

        // ── Found — fetch full details via play/:id ────────────────────────────
        let subject = hit;
        try {
            const playData = await get(`${BASE}/play/${hit.subjectId}`);
            if (playData?.result?.data?.subject) subject = playData.result.data.subject;
        } catch (_) {}

        const trailer = subject.trailer?.videoAddress?.url;
        const cover   = subject.cover?.url || subject.stills?.url;
        const caption  = formatInfo(subject);

        // send poster + info caption
        if (cover) {
            await conn.sendMessage(m.chat, {
                image: { url: cover },
                caption,
            }, { quoted: m });
        } else {
            await reply(caption);
        }

        // send trailer video if available
        if (trailer) {
            await conn.sendMessage(m.chat, {
                video: { url: trailer },
                mimetype: 'video/mp4',
                caption: `🎬 *Trailer — ${subject.title}*`,
                fileName: `${(subject.title || 'trailer').replace(/[^a-z0-9]/gi, '_')}.mp4`,
            }, { quoted: m });
        } else {
            await reply(`ℹ️ No trailer available for *${subject.title}*.`);
        }

    } catch (err) {
        console.error('[MOVIEMAX]', err?.message || err);
        reply('❌ MovieMax error: ' + (err?.message || 'Unknown error'));
    }
};

eagleplug.command = ['movie', 'moviemax', 'movieinfo', 'trending', 'movietrend', 'movietrending'];
eagleplug.tags = ['media'];
eagleplug.help = ['movie <title>', 'trending'];

module.exports = eagleplug;
