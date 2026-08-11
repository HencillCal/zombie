const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, sendBtn, prefix }) => {
    try {
        const res = await axios.get('https://api.brokenvzn.de5.net/api/fun/jokes', { timeout: 15000 });
        const data = res.data?.result;
        if (!data) return reply(S('⚠️ Joke Error', ['*Reason:* No joke found, try again!']));
        const body = `╭══〘 *😂 Joke* 〙═⊷\n┃❍ *Setup:* ${data.setup || ''}\n┃❍ *Punchline:* ${data.punchline || ''}\n╰══════════════════⊷`;
        return sendBtn('😂 Joke', body, [
            { id: `${prefix}joke`, text: '🔄 Another Joke' },
            { id: `${prefix}fact`, text: '🧠 Get a Fact' },
            { id: `${prefix}meme`, text: '🤣 Get a Meme' },
        ]);
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['joke'];
eagleplug.tags = ['fun'];
eagleplug.command = ['joke', 'jokes'];
module.exports = eagleplug;
