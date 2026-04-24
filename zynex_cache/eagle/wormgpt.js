const axios = require('axios');

const BASE = 'https://apiskeith.top/ai/wormgpt';

let eagleplug = async (m, { text, reply, conn, prefix, command }) => {
    if (!text) return reply(
        `╭══〘 *🪱 WORMGPT* 〙═⊷\n` +
        `┃ Uncensored AI assistant\n` +
        `┃ powered by Venice Uncensored.\n` +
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
        const { data } = await axios.get(`${BASE}?q=${encodeURIComponent(text)}`, { timeout: 30000 });

        if (!data?.status) return reply('❌ WormGPT failed. Try again.');

        const result = data.result;
        if (!result) return reply('❌ No response received. Try again.');

        const msg =
            `╭══〘 *🪱 WORMGPT* 〙═⊷\n` +
            `┃ _Venice Uncensored AI_\n` +
            `╰══════════════════⊷\n\n` +
            `*You:* ${text}\n\n` +
            `*WormGPT:*\n${result.trim()}\n\n` +
            `> 🪱 _𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 WormGPT_`;

        await conn.sendMessage(m.chat, { text: msg }, { quoted: m });
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});

    } catch (err) {
        console.error('[WORMGPT]', err?.message || err);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        reply('❌ WormGPT error: ' + (err?.message || 'Unknown error'));
    }
};

eagleplug.command = ['wormgpt', 'darkgpt', 'uncensored', 'veniceai', 'worm'];
eagleplug.tags = ['ai'];
eagleplug.help = ['wormgpt <question>', 'darkgpt explain something'];

module.exports = eagleplug;
