const axios = require('axios');
const { S } = require('../library/lib/style');

const API_BASE = 'https://api.brokenvzn.de5.net/api';

const UNCENSORED_NOTICE = `> ⚠️ _This AI may produce uncensored content. Use responsibly._`;

let eagleplug = async (m, { reply, text, q, command, prefix, sender, conn }) => {
    if (!q && !text) return reply(S('🤖 Venice AI', [
        `*Usage:* ${prefix}${command} <your question>`,
        `_Uncensored AI assistant_`,
        `*Example:* ${prefix}venice what is the history of Rome`,
    ]));

    const prompt = q || text;

    await reply(S('⏳ Thinking...', ['*Status:* Generating response...']));

    try {
        const res = await axios.get(`${API_BASE}/ai/gpt?q=${encodeURIComponent(prompt)}`, { timeout: 60000 });
        const answer = res.data?.answer || res.data?.result || res.data?.text || res.data?.reply;
        if (!answer) throw new Error('No response from API');
        return reply(`╭══〘 *🤖 VENICE AI* 〙═⊷\n┃❍ *Query:* ${prompt.slice(0, 100)}\n╰══════════════════\n\n${answer}\n\n${UNCENSORED_NOTICE}`);
    } catch (e) {
        return reply(S('⚠️ AI Unavailable', [`*Reason:* ${e.message}`, `*Tip:* Try ${prefix}ai instead`]));
    }
};

eagleplug.command = ['venice', 'veniceai', 'uncensoredai'];
eagleplug.tags = ['ai'];
eagleplug.help = ['venice <query>'];
module.exports = eagleplug;
