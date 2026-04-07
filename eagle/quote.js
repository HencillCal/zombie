const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, sendBtn, prefix }) => {
    try {
        const res = await axios.get('https://apiskeith.top/fun/quote', { timeout: 15000 });
        const data = res.data?.result;
        if (!data) return reply(S('⚠️ Quote Error', ['*Reason:* No quote found, try again!']));
        const body = `╭══〘 *💬 Quote* 〙═⊷\n┃❍ *"${data.quote}"*\n┃❍ *Author:* — ${data.author || 'Unknown'}\n╰══════════════════⊷`;
        return sendBtn('💬 Quote', body, [
            { id: `${prefix}quote`, text: '🔄 Another Quote' },
            { id: `${prefix}fact`, text: '🧠 Get a Fact' },
            { id: `${prefix}joke`, text: '😂 Get a Joke' },
        ]);
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['quote'];
eagleplug.tags = ['fun'];
eagleplug.command = ['quote', 'quotes'];
module.exports = eagleplug;
