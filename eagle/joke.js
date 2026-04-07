const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply }) => {
    try {
        const res = await axios.get('https://apiskeith.top/fun/jokes', { timeout: 15000 });
        const data = res.data?.result;
        if (!data) return reply(S('⚠️ Joke Error', ['*Reason:* No joke found, try again!']));
        return reply(S('😂 Joke', [
            `*Setup:* ${data.setup || ''}`,
            `*Punchline:* ${data.punchline || ''}`,
        ]));
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['joke'];
eagleplug.tags = ['fun'];
eagleplug.command = ['joke', 'jokes'];
module.exports = eagleplug;
