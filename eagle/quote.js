const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply }) => {
    try {
        const res = await axios.get('https://apiskeith.top/fun/quote', { timeout: 15000 });
        const data = res.data?.result;
        if (!data) return reply(S('⚠️ Quote Error', ['*Reason:* No quote found, try again!']));
        return reply(S('💬 Quote of the Moment', [
            `*"${data.quote}"*`,
            `*Author:* — ${data.author || 'Unknown'}`,
        ]));
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['quote'];
eagleplug.tags = ['fun'];
eagleplug.command = ['quote', 'quotes'];
module.exports = eagleplug;
