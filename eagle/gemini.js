const axios = require('axios');
const { S } = require('../library/lib/style');
const { pushAIHistory } = require('../library/lib/userdb');

const API_BASE = 'https://api.brokenvzn.de5.net/api';

let eagleplug = async (m, { reply, sendBtn, text, command, prefix, sender }) => {
    if (!text) return reply(S('✨ Gemini AI', [`*Usage:* ${prefix}${command} <your question>`]));
    pushAIHistory(sender, 'user', text);
    try {
        const res = await axios.get(`${API_BASE}/ai/gemini`, { params: { q: text }, timeout: 30000 });
        const answer = res.data?.answer || res.data?.result || 'No response received.';
        pushAIHistory(sender, 'assistant', answer);
        const body = `╭══〘 *✨ Gemini AI* 〙═⊷\n┃❍ *Query:* ${text}\n┃❍ *Answer:* ${answer}\n╰══════════════════⊷`;
        return sendBtn('✨ Gemini AI', body, [
            { id: `${prefix}ai ${text}`, text: '🤖 Try ZYNEX AI' },
            { id: `${prefix}copilot ${text}`, text: '🤖 Try Copilot' },
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Channel', url: 'https://t.me/Eagle1591' }) },
        ]);
    } catch (e) {
        return reply(S('⚠️ Gemini Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['gemini'];
eagleplug.tags = ['ai'];
eagleplug.command = ['gemini'];
module.exports = eagleplug;
