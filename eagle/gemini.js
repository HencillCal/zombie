const axios = require('axios');
const { pushAIHistory } = require('../library/lib/userdb');

let eagleplug = async (m, { reply, text, command, prefix, sender }) => {
    if (!text) return reply(`✨ *Gemini AI*\nUsage: ${prefix}${command} <your question>`);
    pushAIHistory(sender, 'user', text);
    try {
        const res = await axios.get('https://apiskeith.top/ai/gemini', { params: { q: text }, timeout: 30000 });
        const answer = res.data?.result || 'No response received.';
        pushAIHistory(sender, 'assistant', answer);
        return reply(`✨ *Gemini AI*\n\n${answer}\n\n> _Powered by 𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`);
    } catch (e) {
        return reply(`⚠️ Gemini error: ${e.message}`);
    }
};

eagleplug.help = ['gemini'];
eagleplug.tags = ['ai'];
eagleplug.command = ['gemini'];
module.exports = eagleplug;
