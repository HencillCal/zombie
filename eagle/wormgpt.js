const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, text, command, prefix, isOwner }) => {
    if (!isOwner) return reply(S('⛔ Access Denied', ['*Reason:* Owner only command.']));
    if (!text) return reply(S('🔴 WormGPT', [`*Usage:* ${prefix}${command} <query>`]));
    try {
        const res = await axios.get('https://apiskeith.top/ai/wormgpt', { params: { q: text }, timeout: 30000 });
        const answer = res.data?.result || 'No response.';
        return reply(S('🔴 WormGPT', [
            `*Query:* ${text}`,
            `*Answer:* ${answer}`,
        ]));
    } catch (e) {
        return reply(S('⚠️ WormGPT Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['wormgpt'];
eagleplug.tags = ['ai'];
eagleplug.command = ['wormgpt', 'darkgpt', 'uncensored'];
module.exports = eagleplug;
