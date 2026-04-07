const axios = require('axios');

let eagleplug = async (m, { reply }) => {
    try {
        const res = await axios.get('https://apiskeith.top/fun/fact', { timeout: 15000 });
        const fact = res.data?.result;
        if (!fact) return reply('⚠️ No fact found, try again!');
        return reply(`🧠 *Random Fact*\n\n${fact}\n\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`);
    } catch (e) {
        return reply(`⚠️ Error: ${e.message}`);
    }
};

eagleplug.help = ['fact'];
eagleplug.tags = ['fun'];
eagleplug.command = ['fact', 'randomfact'];
module.exports = eagleplug;
