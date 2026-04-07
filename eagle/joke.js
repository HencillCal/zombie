const axios = require('axios');

let eagleplug = async (m, { reply }) => {
    try {
        const res = await axios.get('https://apiskeith.top/fun/jokes', { timeout: 15000 });
        const data = res.data?.result;
        if (!data) return reply('⚠️ No joke found, try again!');
        const setup = data.setup || '';
        const punchline = data.punchline || '';
        return reply(`😂 *Joke*\n\n${setup}\n\n*${punchline}*\n\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`);
    } catch (e) {
        return reply(`⚠️ Error: ${e.message}`);
    }
};

eagleplug.help = ['joke'];
eagleplug.tags = ['fun'];
eagleplug.command = ['joke', 'jokes'];
module.exports = eagleplug;
