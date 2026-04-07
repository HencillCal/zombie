const axios = require('axios');
const { S } = require('../library/lib/style');
const { pushAIHistory, clearAIHistory } = require('../library/lib/userdb');

let eagleplug = async (m, { reply, text, command, prefix, sender }) => {
    if (command === 'clearai') {
        clearAIHistory(sender);
        return reply(S('✅ AI History', ['*Action:* Chat history cleared successfully.']));
    }
    if (!text) return reply(S('🤖 ZYNEX AI', [
        `*Usage:* ${prefix}${command} <your question>`,
        `*Tip:* Use ${prefix}clearai to reset chat history`,
    ]));
    pushAIHistory(sender, 'user', text);
    try {
        const res = await axios.get('https://apiskeith.top/ai/gpt', { params: { q: text }, timeout: 30000 });
        const answer = res.data?.result || 'Sorry, no response received.';
        pushAIHistory(sender, 'assistant', answer);
        return reply(S('🤖 ZYNEX AI', [
            `*Query:* ${text}`,
            `*Answer:* ${answer}`,
        ]));
    } catch (e) {
        return reply(S('⚠️ AI Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['ai'];
eagleplug.tags = ['ai'];
eagleplug.command = ['ai', 'gpt', 'zynex', 'chatgpt', 'bot', 'clearai'];
module.exports = eagleplug;
