const axios = require('axios');
const { S } = require('../library/lib/style');
const { pushAIHistory } = require('../library/lib/userdb');

const API_BASE = 'https://api.brokenvzn.de5.net/api';

let eagleplug = async (m, { reply, sendBtn, text, command, prefix, sender }) => {
    if (!text) return reply(S('🤖 Copilot AI', [`*Usage:* ${prefix}${command} <your question>`]));
    pushAIHistory(sender, 'user', text);
    try {
        const res = await axios.get(`${API_BASE}/ai/gpt?q=${encodeURIComponent(text)}`, { timeout: 30000 });
        const answer = res.data?.answer || res.data?.result || 'No response received.';
        pushAIHistory(sender, 'assistant', answer);
        const body = `╭══〘 *🤖 Copilot AI* 〙═⊷\n┃❍ *Query:* ${text}\n┃❍ *Answer:* ${answer}\n╰══════════════════⊷`;
        return sendBtn('🤖 Copilot AI', body, [
            { id: `${prefix}gemini ${text}`, text: '✨ Try Gemini' },
            { id: `${prefix}ai ${text}`, text: '🤖 Try Zynex AI' },
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Channel', url: 'https://t.me/Eagle1591' }) },
        ]);
    } catch (e) {
        return reply(S('⚠️ Copilot Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['copilot'];
eagleplug.tags = ['ai'];
eagleplug.command = ['copilot', 'mscopilot'];
module.exports = eagleplug;
