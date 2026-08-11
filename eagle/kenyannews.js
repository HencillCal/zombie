const axios = require('axios');
const { S } = require('../library/lib/style');

const NEWS_SOURCES = {
    citizennews: { label: '📺 Citizen TV Kenya', endpoint: 'citizen', url: 'https://www.citizen.digital' },
    ntvnews:     { label: '📺 NTV Kenya',         endpoint: 'ntv',     url: 'https://www.ntv.co.ke' },
    kbcnews:     { label: '📻 KBC Kenya',          endpoint: 'kbc',     url: 'https://www.kbc.co.ke' },
    kenyans:     { label: '🗞️ Kenyans.co.ke',      endpoint: 'kenyans', url: 'https://www.kenyans.co.ke' },
    technews:    { label: '💻 Tech News Kenya',    endpoint: 'technews',url: 'https://techweez.com' },
    sportnews:   { label: '⚽ Sports News',        endpoint: 'sport',   url: 'https://www.standardmedia.co.ke/sports' },
};

function formatStories(stories, label) {
    if (!stories?.length) return null;
    let msg = `╭══〘 *${label}* 〙═⊷\n`;
    stories.slice(0, 6).forEach((s, i) => {
        const title = s.title || s.headline || s.name || 'No title';
        const date  = s.date || s.published || s.time || '';
        const link  = s.url || s.link || '';
        msg += `┃❍ *${i + 1}.* ${title.slice(0, 80)}\n`;
        if (date) msg += `┃   📅 ${String(date).slice(0, 20)}\n`;
        if (link) msg += `┃   🔗 ${link}\n`;
        msg += `┃\n`;
    });
    msg += `╰══════════════════⊷`;
    return msg;
}

let eagleplug = async (m, { conn, reply, command, q, prefix }) => {

    // ── kenyans search ───────────────────────────────────────────────
    if (command === 'kenyansearch') {
        if (!q) return reply(S('🔍 Kenyans Search', [`*Usage:* ${prefix}kenyansearch <topic>`]));
        await reply(S('⏳ Searching...', [`*Query:* ${q}`]));
        try {
            const res = await axios.get(`https://api.brokenvzn.de5.net/api/news/kenyans?q=${encodeURIComponent(q)}`, { timeout: 20000 });
            const data = res.data?.result;
            if (!data) throw new Error('no data');
            return reply(typeof data === 'string' ? data : JSON.stringify(data).slice(0, 1000));
        } catch {
            return reply(S('🔍 Kenyans.co.ke Search', [
                `*Query:* ${q}`,
                `🔗 https://www.kenyans.co.ke/?s=${encodeURIComponent(q)}`,
                `🔗 https://www.standardmedia.co.ke/?s=${encodeURIComponent(q)}`,
            ]));
        }
    }

    // ── news sources ─────────────────────────────────────────────────
    const src = NEWS_SOURCES[command];
    if (!src) return;

    await reply(S('⏳ Loading News...', [`*Source:* ${src.label}`]));
    try {
        const res = await axios.get(`https://api.brokenvzn.de5.net/api/news/${src.endpoint}`, { timeout: 25000 });
        const d = res.data?.result;

        const stories =
            d?.topStories?.filter(s => s?.title)   ||
            d?.breakingNews?.filter(s => s?.title)  ||
            d?.pinnedStories?.filter(s => s?.title) ||
            d?.mostRead?.filter(s => s?.title)      || [];

        let msg = formatStories(stories, src.label);
        if (!msg) {
            return reply(S(src.label, [
                `*Status:* No headlines available right now`,
                `*Visit:* ${src.url}`,
                `*Updated:* ${new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' })}`,
            ]));
        }
        return reply(msg);
    } catch (e) {
        return reply(S(src.label, [
            `*Status:* Could not load news`,
            `*Visit:* ${src.url}`,
            `*Reason:* ${e.message?.slice(0, 80)}`,
        ]));
    }
};

eagleplug.command = ['citizennews', 'ntvnews', 'kbcnews', 'technews', 'kenyans', 'kenyansearch', 'sportnews'];
eagleplug.tags = ['newske'];
eagleplug.help = ['citizennews', 'ntvnews', 'kbcnews', 'kenyans', 'kenyansearch <topic>', 'sportnews'];

module.exports = eagleplug;
