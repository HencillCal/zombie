const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, sendBtn, prefix }) => {
    try {
        const res = await axios.get('https://apiskeith.top/fun/fact', { timeout: 15000 });
        const fact = res.data?.result;
        if (!fact) return reply(S('⚠️ Fact Error', ['*Reason:* No fact found, try again!']));
        const body = `╭══〘 *🧠 Random Fact* 〙═⊷\n┃❍ *Fact:* ${fact}\n╰══════════════════⊷`;
        return sendBtn('🧠 Random Fact', body, [
            { id: `${prefix}fact`, text: '🔄 Another Fact' },
            { id: `${prefix}joke`, text: '😂 Try a Joke' },
            { id: `${prefix}quote`, text: '💬 Get a Quote' },
        ]);
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['fact'];
eagleplug.tags = ['fun'];
eagleplug.command = ['fact', 'randomfact'];
module.exports = eagleplug;
