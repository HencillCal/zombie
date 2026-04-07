const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, sendBtn, prefix }) => {
    try {
        const res = await axios.get('https://apiskeith.top/fun/meme', { timeout: 15000 });
        const data = res.data;
        if (!data?.url) return reply(S('⚠️ Meme Error', ['*Reason:* Could not fetch a meme, try again!']));
        await conn.sendMessage(m.chat, {
            image: { url: data.url },
            caption: S('🤣 Random Meme', [
                `*Title:* ${data.title || 'Meme'}`,
                `*Author:* u/${data.author || 'unknown'}`,
                `*Upvotes:* ⬆️ ${data.ups || 0}`,
            ]),
        }, { quoted: m });
        return sendBtn('🤣 Meme', 'Enjoyed that? Get more!', [
            { id: `${prefix}meme`, text: '🔄 Another Meme' },
            { id: `${prefix}joke`, text: '😂 Get a Joke' },
            { id: `${prefix}fact`, text: '🧠 Get a Fact' },
        ]);
    } catch (e) {
        return reply(S('⚠️ Meme Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['meme'];
eagleplug.tags = ['fun'];
eagleplug.command = ['meme', 'memes'];
module.exports = eagleplug;
