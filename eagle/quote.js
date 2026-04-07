const axios = require('axios');

let eagleplug = async (m, { reply }) => {
    try {
        const res = await axios.get('https://apiskeith.top/fun/quote', { timeout: 15000 });
        const data = res.data?.result;
        if (!data) return reply('⚠️ No quote found, try again!');
        return reply(`💬 *Quote of the Moment*\n\n_"${data.quote}"_\n\n— *${data.author || 'Unknown'}*\n\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`);
    } catch (e) {
        return reply(`⚠️ Error: ${e.message}`);
    }
};

eagleplug.help = ['quote'];
eagleplug.tags = ['fun'];
eagleplug.command = ['quote', 'quotes'];
module.exports = eagleplug;
