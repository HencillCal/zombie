const axios = require('axios');

let eagleplug = async (m, { reply, text, command, prefix }) => {
    if (!text) return reply(`🔍 *Google Search*\nUsage: ${prefix}${command} <query>`);
    await reply('🔍 Searching Google...');
    try {
        const res = await axios.get('https://apiskeith.top/search/google', { params: { q: text }, timeout: 20000 });
        const results = res.data?.result;
        if (!results || (Array.isArray(results) && results.length === 0)) return reply('⚠️ No results found.');
        let msg = `🔍 *Google Search: ${text}*\n\n`;
        if (Array.isArray(results)) {
            results.slice(0, 5).forEach((r, i) => {
                msg += `*${i + 1}.* ${r.title || r.name || ''}\n${r.description || r.snippet || ''}\n🔗 ${r.link || r.url || ''}\n\n`;
            });
        } else {
            msg += typeof results === 'string' ? results : JSON.stringify(results, null, 2);
        }
        msg += `> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`;
        return reply(msg);
    } catch (e) {
        return reply(`⚠️ Search error: ${e.message}`);
    }
};

eagleplug.help = ['google'];
eagleplug.tags = ['tool'];
eagleplug.command = ['google', 'gsearch'];
module.exports = eagleplug;
