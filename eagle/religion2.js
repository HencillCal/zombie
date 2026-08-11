const axios = require('axios');
const { S } = require('../library/lib/style');

const API_BASE = 'https://api.brokenvzn.de5.net/api';

let eagleplug = async (m, { conn, reply, command, q, args, prefix, sender, db }) => {

    // ── islamai / quranai / muslimgpt ─────────────────────────────────
    if (['islamai', 'quranai', 'muslimgpt'].includes(command)) {
        if (!q) return reply(S('🕌 Islam AI', [
            `*Usage:* ${prefix}${command} <question>`,
            `*Example:* ${prefix}islamai What is Ramadan?`,
            `*Topics:* Islamic rulings, Quran, Hadith, prayer, fasting`,
        ]));
        await reply(S('⏳ Thinking...', ['*Status:* Consulting Islamic knowledge...']));
        try {
            const res = await axios.get(`${API_BASE}/ai/gpt?q=${encodeURIComponent('As an Islamic scholar, answer this question: ' + q)}`, { timeout: 60000 });
            const answer = res.data?.answer || res.data?.result || res.data?.response || res.data?.text;
            if (!answer) throw new Error('No response');
            return reply(`╭══〘 *🕌 ISLAM AI* 〙═⊷\n┃❍ *Question:* ${q.slice(0, 100)}\n╰══════════════════\n\n${answer}\n\n_Allahu Akbar — Knowledge for the Ummah_ 🕌`);
        } catch (e) {
            return reply(S('⚠️ AI Unavailable', [`*Reason:* ${e.message}`, `*Tip:* Try ${prefix}quran or ${prefix}bible instead`]));
        }
    }
};

eagleplug.help = ['religion2'];
eagleplug.tags = ['religion'];
eagleplug.command = ['islamai', 'quranai', 'muslimgpt'];
module.exports = eagleplug;
