const axios = require('axios');

const BASE = 'https://api.brokenvzn.de5.net/api/religion/hymnal';

let eagleplug = async (m, { text, reply, conn, prefix, command }) => {
    if (!text) return reply(
        `╭══〘 *🎵 SDA HYMNAL* 〙═⊷\n` +
        `┃ Search the Seventh-day Adventist\n` +
        `┃ Hymnal by title or hymn number.\n` +
        `╰══════════════════⊷\n\n` +
        `*Usage:*\n` +
        `• ${prefix}${command} <hymn title>\n` +
        `• ${prefix}${command} <hymn number>\n\n` +
        `*Examples:*\n` +
        `${prefix}hymnal amazing grace\n` +
        `${prefix}hymnal 108\n` +
        `${prefix}sdahymn holy holy holy\n` +
        `${prefix}hymnbook 1`
    );

    await conn.sendMessage(m.chat, { react: { text: '🎵', key: m.key } }).catch(() => {});
    await reply(`⏳ Searching SDA Hymnal for *"${text}"*...`);

    try {
        const { data } = await axios.get(`${BASE}?q=${encodeURIComponent(text)}`, { timeout: 20000 });

        if (!data?.status) return reply('❌ Hymnal search failed. Try again.');

        const res = data.result;
        const results = res?.results || [];

        if (!results.length) return reply(`❌ No hymns found for *"${text}"*.\n\nTry searching by hymn title or number.`);

        const total = res.totalResults || results.length;

        let msg =
            `╭══〘 *🎵 SDA HYMNAL SEARCH* 〙═⊷\n` +
            `┃🔍 Query: *${text}*\n` +
            `┃📊 Found: *${total} hymn${total !== 1 ? 's' : ''}*\n` +
            `╰══════════════════⊷\n\n`;

        const shown = results.slice(0, 8);
        shown.forEach((h, i) => {
            msg += `*${i + 1}. Hymn #${h.number} — ${h.title}*\n`;
            if (h.url) msg += `🔗 ${h.url}\n`;
            msg += '\n';
        });

        if (total > 8) {
            msg += `> _Showing 8 of ${total} results. Use a more specific title to narrow down._\n\n`;
        }

        msg += `> 🎵 _𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 SDA Hymnal_`;

        await conn.sendMessage(m.chat, { text: msg }, { quoted: m });
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});

    } catch (err) {
        console.error('[HYMNAL]', err?.message || err);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        reply('❌ Hymnal error: ' + (err?.message || 'Unknown error'));
    }
};

eagleplug.command = ['hymnal', 'sdahymn', 'hymnbook', 'hymn', 'adventisthymn'];
eagleplug.tags = ['religion'];
eagleplug.help = ['hymnal <title or number>', 'sdahymn amazing grace'];

module.exports = eagleplug;
