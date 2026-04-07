const yts = require('yt-search');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, text, prefix }) => {
    if (!text) return reply(S('🔎 YouTube Search', [`*Usage:* .ytsearch <query>`]));
    try {
        const search = await yts(text);
        const results = search.all.slice(0, 5);
        if (!results.length) return reply(S('⚠️ No Results', [`*Query:* ${text}`]));
        const lines = results.map((r, i) =>
            `*${i + 1}.* ${r.title}\n   ⏱️ ${r.timestamp || '-'} | 👁️ ${r.views || '-'}\n   🔗 ${r.url}`
        ).join('\n─────────────\n');
        await conn.sendMessage(m.chat, {
            image: { url: results[0].thumbnail },
            caption: `╭══〘 *🔎 YouTube Search* 〙═⊷\n┃❍ *Query:* ${text}\n┃\n${lines}\n╰══════════════════⊷`,
        }, { quoted: m });
    } catch (e) {
        return reply(S('⚠️ Search Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['ytsearch'];
eagleplug.tags = ['media'];
eagleplug.command = ['yts', 'ytsearch'];
module.exports = eagleplug;
