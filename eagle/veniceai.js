const axios = require('axios');
const { S } = require('../library/lib/style');

const UNCENSORED_NOTICE = '_⚠️ This AI provides unrestricted responses. Use responsibly._';

let eagleplug = async (m, { conn, reply, command, q, prefix, sender, pushname }) => {
    if (!q) return reply(S(`🤖 ${command === 'veniceai' || command === 'worm' ? 'Venice AI' : 'Dark GPT'}`, [
        `*Usage:* ${prefix}${command} <message>`,
        `*Example:* ${prefix}${command} Explain quantum physics`,
        UNCENSORED_NOTICE,
    ]));

    await reply(S('⏳ Thinking...', ['*Status:* Generating response...']));

    try {
        const res = await axios.post('https://apiskeith.top/ai/venice', { message: q, chat_id: sender }, { timeout: 60000 });
        const answer = res.data?.result || res.data?.response || res.data?.text || res.data?.reply;
        if (!answer) throw new Error('No response from API');
        return reply(`╭══〘 *🤖 VENICE AI* 〙═⊷\n┃❍ *Query:* ${q.slice(0, 100)}\n╰══════════════════\n\n${answer}\n\n${UNCENSORED_NOTICE}`);
    } catch (e) {
        try {
            const fb = await axios.post('https://apiskeith.top/ai/wormgpt', { message: q, id: sender }, { timeout: 60000 });
            const ans2 = fb.data?.result || fb.data?.response || fb.data?.text;
            if (!ans2) throw new Error('No response');
            return reply(`╭══〘 *🤖 VENICE AI* 〙═⊷\n┃❍ *Query:* ${q.slice(0, 100)}\n╰══════════════════\n\n${ans2}\n\n${UNCENSORED_NOTICE}`);
        } catch (e2) {
            return reply(S('⚠️ AI Unavailable', [`*Reason:* ${e2.message}`, `*Tip:* Try ${prefix}ai instead`]));
        }
    }
};

eagleplug.help = ['veniceai'];
eagleplug.tags = ['ai'];
eagleplug.command = ['veniceai', 'worm'];
module.exports = eagleplug;
