const axios = require('axios');

const BASE = 'https://apiskeith.top/bible/search';

let eagleplug = async (m, { text, reply, conn, prefix, command }) => {
    if (!text) return reply(
        `╭══〘 *📖 BIBLE SEARCH* 〙═⊷\n` +
        `┃ Search Bible verses by keyword,\n` +
        `┃ reference, or topic.\n` +
        `╰══════════════════⊷\n\n` +
        `*Usage:*\n` +
        `• ${prefix}${command} <keyword>\n` +
        `• ${prefix}${command} John 3:16\n` +
        `• ${prefix}${command} love\n` +
        `• ${prefix}${command} Genesis 1:1\n\n` +
        `*Examples:*\n` +
        `${prefix}biblesearch faith\n` +
        `${prefix}bverse Psalm 23:1\n` +
        `${prefix}searchbible grace`
    );

    await conn.sendMessage(m.chat, { react: { text: '📖', key: m.key } }).catch(() => {});
    await reply(`⏳ Searching Bible for *"${text}"*...`);

    try {
        const { data } = await axios.get(`${BASE}?q=${encodeURIComponent(text)}`, { timeout: 20000 });

        if (!data?.status) return reply('❌ Bible search failed. Try again.');

        const res = data.result;
        const verses = res?.verses || [];

        if (!verses.length) return reply(`❌ No Bible verses found for *"${text}"*.`);

        const total = res.totalResults || verses.length;
        const version = res.version === 'K' ? 'KJV' : (res.version || 'KJV');

        let msg =
            `╭══〘 *📖 BIBLE SEARCH* 〙═⊷\n` +
            `┃🔍 Query: *${text}*\n` +
            `┃📚 Version: *${version}*\n` +
            `┃📊 Found: *${total} verse${total !== 1 ? 's' : ''}*\n` +
            `╰══════════════════⊷\n\n`;

        // show up to 5 results
        const shown = verses.slice(0, 5);
        shown.forEach((v, i) => {
            msg += `*${i + 1}. ${v.reference}*\n`;
            if (v.preview?.trim()) {
                msg += `_"${v.preview.trim().replace(/…$/, '').trim()}"_\n`;
            }
            msg += '\n';
        });

        if (total > 5) {
            msg += `> _Showing 5 of ${total} results. Use a more specific query to narrow down._`;
        }

        msg += `\n> 📖 _𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 Bible Search_`;

        await conn.sendMessage(m.chat, { text: msg }, { quoted: m });
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});

    } catch (err) {
        console.error('[BIBLESEARCH]', err?.message || err);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        reply('❌ Bible search error: ' + (err?.message || 'Unknown error'));
    }
};

eagleplug.command = ['biblesearch', 'bverse', 'searchbible', 'findverse', 'bsearch'];
eagleplug.tags = ['religion'];
eagleplug.help = ['biblesearch <keyword or reference>', 'bverse John 3:16'];

module.exports = eagleplug;
