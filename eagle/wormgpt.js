const axios = require('axios');

const API_BASE = 'https://api.brokenvzn.de5.net/api';

let eagleplug = async (m, { text, reply, conn, prefix, command }) => {
    if (!text) return reply(
        `╭══〘 *🪱 WORMGPT* 〙═⊷\n` +
        `┃ Uncensored AI assistant\n` +
        `┃ powered by Zynex AI.\n` +
        `╰══════════════════⊷\n\n` +
        `*Usage:*\n` +
        `• ${prefix}${command} <your question>\n\n` +
        `*Examples:*\n` +
        `${prefix}wormgpt explain quantum computing\n` +
        `${prefix}darkgpt write a persuasive essay\n` +
        `${prefix}uncensored what are the rules of chess`
    );

    await conn.sendMessage(m.chat, { react: { text: '🪱', key: m.key } }).catch(() => {});
    await reply(`⏳ WormGPT is thinking...`);

    try {
        const { data } = await axios.get(`${API_BASE}/ai/gpt?q=${encodeURIComponent(text)}`, { timeout: 30000 });

        if (!data?.ok && data?.ok !== 'True') return reply('❌ WormGPT failed. Try again.');

        const result = data.answer;
        if (!result) return reply('❌ No response received. Try again.');

        const msg =
            `╭══〘 *🪱 WORMGPT* 〙═⊷\n` +
            `┃ _Zynex Uncensored AI_\n` +
            `┃\n` +
            `┃ ${result.split('\n').join('\n┃ ')}\n` +
            `╰══════════════════⊷`;

        await reply(msg);
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});

    } catch (err) {
        console.error('[WORMGPT]', err?.message || err);
        reply('❌ WormGPT error: ' + (err?.message || 'Unknown error'));
    }
};

eagleplug.command = ['wormgpt', 'darkgpt', 'uncensored'];
eagleplug.tags = ['ai'];
eagleplug.help = ['wormgpt <query>'];
module.exports = eagleplug;
