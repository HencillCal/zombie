const axios = require('axios');

let eagleplug = async (m, { reply, command }) => {
    const endpoint = command === 'truth' ? 'truth' : 'dare';
    try {
        const res = await axios.get(`https://apiskeith.top/fun/${endpoint}`, { timeout: 15000 });
        const result = res.data?.result;
        if (!result) return reply(`⚠️ No ${endpoint} found, try again!`);
        const emoji = command === 'truth' ? '🎯' : '🔥';
        const title = command === 'truth' ? 'Truth' : 'Dare';
        return reply(`${emoji} *${title}*\n\n${result}\n\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`);
    } catch (e) {
        return reply(`⚠️ Error: ${e.message}`);
    }
};

eagleplug.help = ['truth'];
eagleplug.tags = ['fun'];
eagleplug.command = ['truth', 'dare'];
module.exports = eagleplug;
