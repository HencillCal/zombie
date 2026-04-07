const axios = require('axios');
const { S } = require('../library/lib/style');
const { pushAIHistory } = require('../library/lib/userdb');

let eagleplug = async (m, { reply, text, command, prefix, sender }) => {
    if (!text) return reply(S('✨ Gemini AI', [`*Usage:* ${prefix}${command} <your question>`]));
    pushAIHistory(sender, 'user', text);
    try {
        const res = await axios.get('https://apiskeith.top/ai/gemini', { params: { q: text }, timeout: 30000 });
        const answer = res.data?.result || 'No response received.';
        pushAIHistory(sender, 'assistant', answer);
        return reply(S('✨ Gemini AI', [
            `*Query:* ${text}`,
            `*Answer:* ${answer}`,
        ]));
    } catch (e) {
        return reply(S('⚠️ Gemini Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['gemini'];
eagleplug.tags = ['ai'];
eagleplug.command = ['gemini'];
module.exports = eagleplug;
