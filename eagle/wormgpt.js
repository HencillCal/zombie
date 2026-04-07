const axios = require('axios');

let eagleplug = async (m, { reply, text, command, prefix, isOwner }) => {
    if (!isOwner) return reply('👑 Owner only command.');
    if (!text) return reply(`🔴 *WormGPT*\nUsage: ${prefix}${command} <query>`);
    try {
        const res = await axios.get('https://apiskeith.top/ai/wormgpt', { params: { q: text }, timeout: 30000 });
        const answer = res.data?.result || 'No response.';
        return reply(`🔴 *WormGPT*\n\n${answer}\n\n> _Powered by 𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`);
    } catch (e) {
        return reply(`⚠️ Error: ${e.message}`);
    }
};

eagleplug.help = ['wormgpt'];
eagleplug.tags = ['ai'];
eagleplug.command = ['wormgpt', 'darkgpt', 'uncensored'];
module.exports = eagleplug;
