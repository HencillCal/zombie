const axios = require('axios');

const API_BASE = 'https://api.brokenvzn.de5.net/api';

let eagleplug = async (m, { conn, args, text, reply, command }) => {
    if (!text) {
        return reply(
            `🤖 *Hello! I am Zynex AI.*\n\n` +
            `How can I help you today?\n\n` +
            `*Usage:*\n` +
            `• \`.${command} What is gravity?\`\n` +
            `• \`.${command} Write a Python script to scrape a website\``
        );
    }

    try {
        await conn.sendMessage(m.chat, { react: { text: "💬", key: m.key } });

        let result = "";

        try {
            const { data } = await axios.get(`${API_BASE}/ai/gpt?q=${encodeURIComponent(text)}`, { timeout: 30000 });
            if (data && (data.ok || data.ok === 'True') && data.answer) {
                result = data.answer;
            }
        } catch (e1) {
            console.log('[AI API FAILED]', e1.message);
        }

        if (!result) {
            return reply(`❌ *AI Error:*\n\nSorry, the AI server is currently busy or unresponsive. Please try again later.`);
        }

        await reply(`🤖 *Zynex AI*\n\n${result}`);

    } catch (err) {
        console.error('[AI CHATBOT ERROR]', err);
        reply(`❌ *An unexpected error occurred:*\n\n${err.message}`);
    }
};

eagleplug.command = ['ai', 'chatgpt', 'gpt', 'bot', 'zynex'];
eagleplug.tags = ['ai'];
eagleplug.help = ['ai <query>', 'chatgpt <query>'];

module.exports = eagleplug;
