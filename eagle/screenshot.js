const axios = require('axios');

let eagleplug = async (m, { conn, text, reply }) => {
    if (!text) return reply(`❌ Usage: .ss https://example.com`);

    let url = text.trim();
    if (!url.startsWith('http')) url = 'https://' + url;

    await conn.sendMessage(m.chat, { react: { text: '📸', key: m.key } });

    try {
        const ssUrl = `https://image.thum.io/get/width/1280/crop/800/noanimate/${encodeURIComponent(url)}`;
        const res = await axios.get(ssUrl, { responseType: 'arraybuffer', timeout: 20000 });
        const buffer = Buffer.from(res.data);

        await conn.sendMessage(m.chat, {
            image: buffer,
            caption:
                `╭══〘 *📸 SCREENSHOT* 〙═⊷\n` +
                `┃❍ *URL:* ${url}\n` +
                `╰══════════════════⊷`,
            contextInfo: { externalAdReply: {
                title: '📸 Web Screenshot',
                body: url,
                mediaType: 1,
                renderLargerThumbnail: false,
            }}
        }, { quoted: m });

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
    } catch (e) {
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        reply(`❌ Failed to capture screenshot.\n> ${e.message}`);
    }
};

eagleplug.command = ['ss', 'screenshot', 'webshot', 'webscreenshot'];
eagleplug.tags = ['tool'];
eagleplug.help = ['ss <url>'];
module.exports = eagleplug;
