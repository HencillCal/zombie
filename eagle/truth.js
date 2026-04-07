const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, command }) => {
    const endpoint = command === 'truth' ? 'truth' : 'dare';
    const emoji = command === 'truth' ? '🎯' : '🔥';
    const title = command === 'truth' ? 'Truth' : 'Dare';
    try {
        const res = await axios.get(`https://apiskeith.top/fun/${endpoint}`, { timeout: 15000 });
        const result = res.data?.result;
        if (!result) return reply(S(`⚠️ ${title} Error`, ['*Reason:* No result, try again!']));
        return reply(S(`${emoji} ${title}`, [`*Challenge:* ${result}`]));
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['truth'];
eagleplug.tags = ['fun'];
eagleplug.command = ['truth', 'dare'];
module.exports = eagleplug;
