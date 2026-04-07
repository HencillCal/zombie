const axios = require('axios');
const { S } = require('../library/lib/style');

const SDA_HYMNS = [
    { num: 1, title: 'Praise to the Lord, the Almighty', lyrics: 'Praise to the Lord, the Almighty, the King of creation!\nO my soul, praise Him, for He is thy health and salvation!' },
    { num: 2, title: 'Come, Thou Almighty King', lyrics: 'Come, Thou Almighty King,\nHelp us Thy name to sing,\nHelp us to praise!' },
    { num: 100, title: 'Great Is Thy Faithfulness', lyrics: 'Great is Thy faithfulness, O God my Father,\nThere is no shadow of turning with Thee.' },
];

let eagleplug = async (m, { conn, reply, command, q, args, prefix }) => {

    // ── bible / verse / findverse / bsearch ───────────────────────────
    if (['bible', 'verse', 'findverse', 'bsearch', 'searchbible'].includes(command)) {
        if (!q) return reply(S('📖 Bible', [
            `*Usage:* ${prefix}${command} <reference>`,
            `*Example:* ${prefix}bible John 3:16`,
            `*Example:* ${prefix}bible Psalm 23:1-3`,
        ]));
        await reply(S('⏳ Fetching...', []));
        try {
            const res = await axios.get(`https://bible-api.com/${encodeURIComponent(q)}?translation=kjv`, { timeout: 15000 });
            const data = res.data;
            if (!data?.text) throw new Error('Verse not found');
            const text = data.verses ? data.verses.map(v => `[${v.book_name} ${v.chapter}:${v.verse}] ${v.text.trim()}`).join('\n\n') : data.text;
            return reply(`╭══〘 *📖 BIBLE* 〙═⊷\n┃❍ *Reference:* ${data.reference}\n┃❍ *Translation:* KJV\n╰══════════════════\n\n${text}`);
        } catch (e) {
            return reply(S('⚠️ Not Found', [`*Reference:* ${q}`, `*Reason:* ${e.message}`, `*Tip:* Use format "Book Chapter:Verse" e.g. "John 3:16"`]));
        }
    }

    // ── biblesearch / bverse ──────────────────────────────────────────
    if (['biblesearch', 'bverse'].includes(command)) {
        if (!q) return reply(S('🔍 Bible Search', [`*Usage:* ${prefix}${command} <keyword>`, `*Example:* ${prefix}biblesearch love`]));
        await reply(S('⏳ Searching...', []));
        try {
            const res = await axios.get(`https://bible-api.com/${encodeURIComponent(q)}`, { timeout: 15000 });
            const data = res.data;
            if (!data?.text) throw new Error('Not found');
            return reply(S(`📖 ${data.reference}`, [data.text.trim().slice(0, 800)]));
        } catch (e) {
            return reply(S('⚠️ Not Found', [`*Search:* ${q}`]));
        }
    }

    // ── hymnal / sdahymn / hymnbook / hymn / adventisthymn ───────────
    if (['hymnal', 'sdahymn', 'hymnbook', 'hymn', 'adventisthymn'].includes(command)) {
        const num = parseInt(args[0]);
        if (!num) return reply(S('🎵 SDA Hymnal', [
            `*Usage:* ${prefix}${command} <hymn number>`,
            `*Example:* ${prefix}hymn 1`,
            `*Range:* 1-695`,
        ]));
        try {
            const res = await axios.get(`https://apiskeith.top/religion/hymnal`, { params: { num }, timeout: 15000 });
            const data = res.data?.result || res.data;
            const title = data?.title || `Hymn #${num}`;
            const lyrics = data?.lyrics || data?.text || 'Lyrics not available';
            return reply(`╭══〘 *🎵 SDA HYMNAL #${num}* 〙═⊷\n┃❍ *Title:* ${title}\n╰══════════════════\n\n${lyrics.slice(0, 3000)}`);
        } catch (e) {
            const local = SDA_HYMNS.find(h => h.num === num);
            if (local) return reply(`╭══〘 *🎵 SDA HYMNAL #${num}* 〙═⊷\n┃❍ *Title:* ${local.title}\n╰══════════════════\n\n${local.lyrics}`);
            return reply(S('⚠️ Hymn Not Found', [`*Number:* ${num}`, `*Tip:* Valid range is 1-695`]));
        }
    }
};

eagleplug.help = ['bible'];
eagleplug.tags = ['religion'];
eagleplug.command = ['bible', 'verse', 'findverse', 'bsearch', 'searchbible', 'biblesearch', 'bverse', 'hymnal', 'sdahymn', 'hymnbook', 'hymn', 'adventisthymn'];
module.exports = eagleplug;
