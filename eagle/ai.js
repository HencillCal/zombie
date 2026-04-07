const axios = require('axios');
const { pushAIHistory, getAIHistory, clearAIHistory } = require('../library/lib/userdb');

let eagleplug = async (m, { conn, reply, text, command, prefix, sender }) => {
    if (command === 'clearai') {
        clearAIHistory(sender);
        return reply('✅ Your AI chat history has been cleared.');
    }
    if (!text) return reply(`🤖 *${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'} AI*\nUsage: ${prefix}${command} <your question>\n\n💡 Tip: Use ${prefix}clearai to reset your chat history.`);

    pushAIHistory(sender, 'user', text);

    try {
        const res = await axios.get(`https://apiskeith.top/ai/gpt`, { params: { q: text }, timeout: 30000 });
        const answer = res.data?.result || 'Sorry, I could not get a response.';
        pushAIHistory(sender, 'assistant', answer);
        return reply(`🤖 *𝗭𝗬𝗡𝗘𝗫 AI*\n\n${answer}\n\n> _Powered by 𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`);
    } catch (e) {
        return reply(`⚠️ AI error: ${e.message}`);
    }
};

eagleplug.help = ['ai'];
eagleplug.tags = ['ai'];
eagleplug.command = ['ai', 'gpt', 'zynex', 'chatgpt', 'bot', 'clearai'];
module.exports = eagleplug;
