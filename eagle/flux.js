const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, text, command, prefix }) => {
    if (!text) return reply(S('🎨 AI Image Generator', [
        `*Usage:* ${prefix}${command} <describe your image>`,
        `*Example:* ${prefix}${command} a lion in space wearing a crown`,
    ]));
    await reply(S('⏳ Generating...', ['*Status:* Creating your image, please wait...']));
    try {
        const res = await axios.get('https://apiskeith.top/ai/flux', { params: { q: text }, responseType: 'arraybuffer', timeout: 60000 });
        await conn.sendMessage(m.chat, {
            image: Buffer.from(res.data),
            caption: S('🎨 AI Generated Image', [`*Prompt:* ${text}`]),
        }, { quoted: m });
    } catch (e) {
        return reply(S('⚠️ Generation Failed', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['flux'];
eagleplug.tags = ['ai'];
eagleplug.command = ['flux', 'aiimage', 'genimage', 'imagine'];
module.exports = eagleplug;
