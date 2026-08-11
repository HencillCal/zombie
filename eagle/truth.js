const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, sendBtn, command, prefix }) => {
    const endpoint = command === 'truth' ? 'truth' : 'dare';
    const emoji = command === 'truth' ? '🎯' : '🔥';
    const title = command === 'truth' ? 'Truth' : 'Dare';
    try {
        const res = await axios.get(`https://api.brokenvzn.de5.net/api/fun/${endpoint}`, { timeout: 15000 });
        const result = res.data?.result;
        if (!result) return reply(S(`⚠️ ${title} Error`, ['*Reason:* No result, try again!']));
        const body = `╭══〘 *${emoji} ${title}* 〙═⊷\n┃❍ *Challenge:* ${result}\n╰══════════════════⊷`;
        return sendBtn(`${emoji} ${title}`, body, [
            { id: `${prefix}truth`, text: '🎯 Truth' },
            { id: `${prefix}dare`, text: '🔥 Dare' },
            { id: `${prefix}joke`, text: '😂 Get a Joke' },
        ]);
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['truth'];
eagleplug.tags = ['fun'];
eagleplug.command = ['truth', 'dare'];
module.exports = eagleplug;
