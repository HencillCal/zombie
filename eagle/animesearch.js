const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, q, prefix }) => {

    // ── animenews ────────────────────────────────────────────────────
    if (command === 'animenews') {
        await reply(S('⏳ Loading Anime News...', []));
        try {
            const res = await axios.get('https://api.jikan.moe/v4/news?page=1', { timeout: 15000 });
            const articles = res.data?.data?.slice(0, 5);
            if (!articles?.length) throw new Error('No news found');
            let msg = `╭══〘 *🎌 ANIME NEWS* 〙═⊷\n`;
            articles.forEach((a, i) => {
                msg += `┃\n┃❍ *${i + 1}. ${a.title || 'No title'}*\n`;
                msg += `┃   📅 ${a.date ? a.date.slice(0, 10) : 'N/A'}\n`;
                msg += `┃   🔗 ${a.url || ''}\n`;
            });
            msg += `╰══════════════════⊷`;
            return reply(msg);
        } catch {
            try {
                const res2 = await axios.get('https://api.jikan.moe/v4/anime?order_by=start_date&sort=desc&limit=5', { timeout: 15000 });
                const items = res2.data?.data;
                let msg = `╭══〘 *🎌 LATEST ANIME* 〙═⊷\n`;
                items.forEach((a, i) => {
                    msg += `┃❍ *${i + 1}. ${a.title}*\n`;
                    msg += `┃   ⭐ Score: ${a.score || 'N/A'} | Episodes: ${a.episodes || '?'}\n`;
                    msg += `┃   📅 Aired: ${a.aired?.string || 'N/A'}\n┃\n`;
                });
                msg += `╰══════════════════⊷`;
                return reply(msg);
            } catch (e2) {
                return reply(S('⚠️ Failed', [`*Reason:* ${e2.message}`]));
            }
        }
    }

    // ── animesearch / animefind / animefinder ────────────────────────
    if (['animesearch', 'animefind', 'animefinder'].includes(command)) {
        if (!q) return reply(S('🎌 Anime Search', [
            `*Usage:* ${prefix}${command} <anime name>`,
            `*Example:* ${prefix}${command} naruto`,
        ]));
        await reply(S('⏳ Searching...', [`*Query:* ${q}`]));
        try {
            const res = await axios.get(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(q)}&limit=3`, { timeout: 15000 });
            const results = res.data?.data;
            if (!results?.length) return reply(S('❌ No Results', [`*Query:* ${q}`, 'No anime found with that name.']));
            const a = results[0];
            const msg =
                `╭══〘 *🎌 ANIME INFO* 〙═⊷\n` +
                `┃❍ *Title:* ${a.title}\n` +
                `┃❍ *English:* ${a.title_english || 'N/A'}\n` +
                `┃❍ *Type:* ${a.type || 'N/A'}\n` +
                `┃❍ *Episodes:* ${a.episodes || '?'}\n` +
                `┃❍ *Status:* ${a.status || 'N/A'}\n` +
                `┃❍ *Score:* ⭐ ${a.score || 'N/A'}\n` +
                `┃❍ *Ranked:* #${a.rank || 'N/A'}\n` +
                `┃❍ *Genres:* ${a.genres?.map(g => g.name).join(', ') || 'N/A'}\n` +
                `┃❍ *Aired:* ${a.aired?.string || 'N/A'}\n` +
                `┃\n┃❍ *Synopsis:*\n┃${(a.synopsis || 'N/A').slice(0, 300)}...\n` +
                `╰══════════════════⊷`;

            if (a.images?.jpg?.image_url) {
                return conn.sendMessage(m.chat, {
                    image: { url: a.images.jpg.image_url },
                    caption: msg,
                }, { quoted: m });
            }
            return reply(msg);
        } catch (e) {
            return reply(S('⚠️ Anime Search Failed', [`*Reason:* ${e.message}`]));
        }
    }
};

eagleplug.command = ['animenews', 'animesearch', 'animefind', 'animefinder'];
eagleplug.tags = ['anime'];
eagleplug.help = ['animenews', 'animesearch <name>'];

module.exports = eagleplug;
