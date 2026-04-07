const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, sendBtn, text, command, prefix }) => {
    if (!text) return reply(S('🔍 Google Search', [`*Usage:* ${prefix}${command} <query>`]));
    await reply(S('🔍 Searching...', ['*Status:* Looking up Google results...']));
    try {
        const res = await axios.get('https://apiskeith.top/search/google', { params: { q: text }, timeout: 20000 });
        const results = res.data?.result;
        if (!results || (Array.isArray(results) && results.length === 0)) return reply(S('⚠️ No Results', [`*Query:* ${text}`]));
        let bodyLines = [`*Query:* ${text}`, ``];
        if (Array.isArray(results)) {
            results.slice(0, 5).forEach((r, i) => {
                bodyLines.push(`*${i + 1}.* ${r.title || r.name || ''}`);
                if (r.description || r.snippet) bodyLines.push(`   ${(r.description || r.snippet).slice(0, 120)}`);
                if (r.link || r.url) bodyLines.push(`   🔗 ${r.link || r.url}`);
            });
        } else {
            bodyLines.push(`*Result:* ${typeof results === 'string' ? results : JSON.stringify(results)}`);
        }
        const body = `╭══〘 *🔍 Google Search* 〙═⊷\n${bodyLines.map(l => `┃❍ ${l}`).join('\n')}\n╰══════════════════⊷`;
        return sendBtn('🔍 Google Search', body, [
            { id: `${prefix}google`, text: '🔍 New Search' },
            { id: `${prefix}translate ${text}`, text: '🌐 Translate This' },
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Channel', url: 'https://t.me/Eagle1591' }) },
        ]);
    } catch (e) {
        return reply(S('⚠️ Search Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['google'];
eagleplug.tags = ['tool'];
eagleplug.command = ['google', 'gsearch'];
module.exports = eagleplug;
