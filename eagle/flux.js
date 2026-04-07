const axios = require('axios');

let eagleplug = async (m, { conn, reply, text, command, prefix }) => {
    if (!text) return reply(`🎨 *AI Image Generator*\nUsage: ${prefix}${command} <describe your image>\n\nExample: ${prefix}${command} a lion in space wearing a crown`);
    await reply('⏳ Generating your image, please wait...');
    try {
        const res = await axios.get('https://apiskeith.top/ai/flux', { params: { q: text }, responseType: 'arraybuffer', timeout: 60000 });
        const buffer = Buffer.from(res.data);
        await conn.sendMessage(m.chat, {
            image: buffer,
            caption: `🎨 *AI Generated Image*\n📝 Prompt: _${text}_\n\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`
        }, { quoted: m });
    } catch (e) {
        return reply(`⚠️ Image generation failed: ${e.message}`);
    }
};

eagleplug.help = ['flux'];
eagleplug.tags = ['ai'];
eagleplug.command = ['flux', 'aiimage', 'genimage', 'imagine'];
module.exports = eagleplug;
