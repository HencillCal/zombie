const axios = require('axios');

const BASE = 'https://api.brokenvzn.de5.net/api/ai/gpt';

let eagleplug = async (m, { text, reply, conn, prefix, command }) => {
    if (!text) return reply(
        `╭══〘 *☪️ QURAN AI* 〙═⊷\n` +
        `┃ Ask any question and get answers\n` +
        `┃ from relevant Quran passages.\n` +
        `╰══════════════════⊷\n\n` +
        `*Usage:*\n` +
        `• ${prefix}${command} <your question or topic>\n\n` +
        `*Examples:*\n` +
        `${prefix}quran what is patience\n` +
        `${prefix}muslim tell me about prayer\n` +
        `${prefix}islamai mercy of Allah\n` +
        `${prefix}quranai what does Islam say about family`
    );

    await conn.sendMessage(m.chat, { react: { text: '☪️', key: m.key } }).catch(() => {});
    await reply(`⏳ Searching Quran for *"${text}"*...`);

    try {
        const { data } = await axios.get(`${BASE}?q=${encodeURIComponent(text)}`, { timeout: 25000 });

        if (!data?.status) return reply('❌ Quran AI search failed. Try again.');

        const res = data.result;
        const results = res?.results || [];

        if (!results.length) return reply(`❌ No Quran passages found for *"${text}"*.`);

        let msg =
            `╭══〘 *☪️ QURAN AI* 〙═⊷\n` +
            `┃🔍 Query: *${text}*\n` +
            `┃📊 Top ${Math.min(results.length, 3)} relevant passages\n` +
            `╰══════════════════⊷\n\n`;

        const shown = results.slice(0, 3);
        shown.forEach((r, i) => {
            const pct = Math.round((r.similarity || 0) * 100);
            msg += `*${i + 1}. ${r.surah_title}* _(${pct}% match)_\n`;
            msg += `📖 ${r.content?.trim()}\n`;
            if (r.surah_url) msg += `🔗 ${r.surah_url}\n`;
            msg += '\n';
        });

        msg += `> ☪️ _𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 Quran AI_`;

        await conn.sendMessage(m.chat, { text: msg }, { quoted: m });
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});

    } catch (err) {
        console.error('[MUSLIMGPT]', err?.message || err);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        reply('❌ Quran AI error: ' + (err?.message || 'Unknown error'));
    }
};

eagleplug.command = ['quran', 'muslim', 'islamai', 'quranai', 'muslimgpt'];
eagleplug.tags = ['religion'];
eagleplug.help = ['quran <question or topic>', 'muslim what is patience'];

module.exports = eagleplug;
