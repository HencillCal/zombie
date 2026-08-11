const fetch = require('node-fetch');
const FormData = require('form-data');

let eagleplug = async (m, { conn, reply, quoted, mime }) => {
    const API_KEY = process.env.REMOVE_BG_API_KEY || global.REMOVE_BG_API_KEY;

    if (!API_KEY) {
        return reply(
            `❌ *RemoveBG API key not set.*\n\n` +
            `Please ask the bot owner to set the *REMOVE_BG_API_KEY* environment variable.\n` +
            `Get a free key at: https://www.remove.bg/api`
        );
    }

    const isImage = mime && (mime.includes('image/jpeg') || mime.includes('image/png') || mime.includes('image/webp'));
    if (!quoted || !isImage) {
        return reply(`🖼️ *Usage:* Reply to an image with *.removebg*\n\nThis removes the background from photos.`);
    }

    try {
        reply('⏳ Removing background, please wait...');

        const { downloadMediaMessage } = require('@whiskeysockets/baileys');
        const buffer = await downloadMediaMessage(quoted, 'buffer', {});

        const form = new FormData();
        form.append('image_file', buffer, { filename: 'image.jpg', contentType: mime });
        form.append('size', 'auto');

        const res = await fetch('https://api.remove.bg/v1.0/removebg', {
            method: 'POST',
            headers: { 'X-Api-Key': API_KEY, ...form.getHeaders() },
            body: form,
        });

        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err?.errors?.[0]?.title || `API error ${res.status}`);
        }

        const resultBuffer = await res.buffer();

        await conn.sendMessage(m.chat, {
            image: resultBuffer,
            caption: `✅ *Background Removed Successfully!*\n\n_Powered by Remove.bg_`,
            mimetype: 'image/png',
        }, { quoted: m });
    } catch (e) {
        reply(`❌ Failed to remove background: ${e.message}`);
    }
};

eagleplug.command = ['removebg', 'rmbg', 'nobg'];
eagleplug.tags = ['tool'];
eagleplug.help = ['removebg (reply to image)'];

module.exports = eagleplug;
