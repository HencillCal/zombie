const axios = require('axios');

let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
    if (!text) return reply(`🎨 *AI Image Generator (Flux)*\n\nGenerate images from text using AI.\n\n📝 Usage: ${prefix + command} <description>\nExample: ${prefix + command} a futuristic city at sunset\nExample: ${prefix + command} anime girl with blue hair`);

    try {
        await conn.sendMessage(m.chat, { react: { text: '🎨', key: m.key } });
        reply('⏳ Generating image... This may take a moment.');

        const response = await axios.get(`https://apiskeith.top/ai/flux?prompt=${encodeURIComponent(text)}`, {
            timeout: 120000,
            responseType: 'arraybuffer'
        });

        const buffer = Buffer.from(response.data);

        if (buffer.length < 500) {
            try {
                const json = JSON.parse(buffer.toString());
                if (json.error) return reply('❌ ' + json.error);
                if (json.result) {
                    return await conn.sendMessage(m.chat, { image: { url: json.result }, caption: `🎨 *Prompt:* ${text}` }, { quoted: m });
                }
            } catch {}
        }

        await conn.sendMessage(m.chat, { image: buffer, caption: `🎨 *Prompt:* ${text}` }, { quoted: m });

    } catch (err) {
        reply('❌ Failed to generate image: ' + err.message);
    }
};

eagleplug.command = ['flux', 'imagine', 'genimage', 'aiimage'];
eagleplug.tags = ['ai'];
eagleplug.help = ['flux <prompt>', 'imagine <prompt>'];

module.exports = eagleplug;
