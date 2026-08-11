const axios = require('axios');

const BASE = 'https://bible-api.com';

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
        // bible-api.com: GET /john+3:16 or /john+3:16-20
        const query = encodeURIComponent(text.replace(/\s+/g, '+'));
        const { data } = await axios.get(`${BASE}/${query}`, { timeout: 20000 });

        if (!data?.verses?.length && !data?.text) return reply(`❌ No Bible verses found for *"${text}"*.\n\nTry a reference like: *John 3:16* or *Psalm 23*`);

        const verses = data.verses || [{ book_name: data.reference, chapter: '', verse: '', text: data.text }];

        let msg =
            `╭══〘 *📖 BIBLE SEARCH* 〙═⊷\n` +
            `┃🔍 Query: *${text}*\n` +
            `┃📚 Version: *${data.translation_name || 'KJV'}*\n` +
            `┃📊 Found: *${verses.length} verse${verses.length !== 1 ? 's' : ''}*\n` +
            `╰══════════════════⊷\n\n`;

        verses.slice(0, 5).forEach((v, i) => {
            const ref = v.book_name ? `${v.book_name} ${v.chapter}:${v.verse}` : data.reference;
            msg += `*${i + 1}. ${ref}*\n`;
            msg += `_"${(v.text || '').trim()}"_\n\n`;
        });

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
