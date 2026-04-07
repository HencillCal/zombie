const axios = require('axios');
const { S } = require('../library/lib/style');

const ENDPOINTS = [
    'https://apiskeith.top/ai/wormgpt',
    'https://apiskeith.top/ai/gpt',
];

let eagleplug = async (m, { reply, text, command, prefix, isOwner }) => {
    if (!isOwner) return reply(S('⛔ Access Denied', ['*Reason:* Owner only command.']));
    if (!text) return reply(S('🔴 WormGPT', [
        `*Usage:* ${prefix}${command} <query>`,
        `*Note:* Uncensored AI — no content filters`,
    ]));

    let lastError = null;
    for (let i = 0; i < ENDPOINTS.length; i++) {
        try {
            const res = await axios.get(ENDPOINTS[i], { params: { q: text }, timeout: 30000 });
            const answer = res.data?.result || res.data?.response || 'No response.';
            const note = i > 0 ? `\n┃❍ *Note:* Primary endpoint offline, used fallback` : '';
            return reply(S('🔴 WormGPT', [
                `*Query:* ${text}`,
                `*Answer:* ${answer}`,
                ...(i > 0 ? [`*Note:* Primary endpoint offline, used fallback`] : []),
            ]));
        } catch (e) {
            lastError = e;
        }
    }
    return reply(S('⚠️ WormGPT Error', [
        `*Reason:* ${lastError?.response ? `HTTP ${lastError.response.status} — All endpoints failed` : lastError?.message}`,
        `*Fix:* Try again in a few minutes`,
    ]));
};

eagleplug.help = ['wormgpt'];
eagleplug.tags = ['ai'];
eagleplug.command = ['wormgpt', 'darkgpt', 'uncensored'];
module.exports = eagleplug;
