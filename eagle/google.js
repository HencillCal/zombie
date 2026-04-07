const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, text, command, prefix }) => {
    if (!text) return reply(S('🔍 Google Search', [`*Usage:* ${prefix}${command} <query>`]));
    await reply(S('🔍 Searching...', ['*Status:* Looking up Google results...']));
    try {
        const res = await axios.get('https://apiskeith.top/search/google', { params: { q: text }, timeout: 20000 });
        const results = res.data?.result;
        if (!results || (Array.isArray(results) && results.length === 0)) return reply(S('⚠️ No Results', [`*Query:* ${text}`]));
        if (Array.isArray(results)) {
            const lines = [`*Query:* ${text}`, ``];
            results.slice(0, 5).forEach((r, i) => {
                lines.push(`*${i + 1}.* ${r.title || r.name || ''}`);
                if (r.description || r.snippet) lines.push(`   ${(r.description || r.snippet).slice(0, 120)}`);
                if (r.link || r.url) lines.push(`   🔗 ${r.link || r.url}`);
            });
            return reply(S('🔍 Google Search', lines));
        }
        return reply(S('🔍 Google Search', [`*Query:* ${text}`, `*Result:* ${typeof results === 'string' ? results : JSON.stringify(results)}`]));
    } catch (e) {
        return reply(S('⚠️ Search Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['google'];
eagleplug.tags = ['tool'];
eagleplug.command = ['google', 'gsearch'];
module.exports = eagleplug;
