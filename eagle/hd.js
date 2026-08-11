const axios = require('axios');
const FormData = require('form-data');

let eagleplug = async (m, { conn, text, reply, prefix, command, quoted, mime }) => {
    const isImage = /image\/(jpeg|png|webp|jpg)/.test(mime);

    if (!quoted && !text) {
        return reply(
            `🔍 *AI HD Image Enhancer*\n\n` +
            `Upscale and enhance any image to HD quality using AI.\n\n` +
            `📝 *Usage:*\n` +
            `• Reply to an image with *${prefix + command}*\n` +
            `• Or: *${prefix + command}* <image url>\n\n` +
            `*Aliases:* remini, upscale, enhance`
        );
    }

    let imageUrl = '';

    if (quoted && isImage) {
        try {
            await conn.sendMessage(m.chat, { react: { text: '🔍', key: m.key } });
            reply('⏳ Uploading image and enhancing to HD quality...');

            const media = await conn.downloadMediaMessage(quoted);

            const form = new FormData();
            form.append('file', media, { filename: 'image.jpg', contentType: mime || 'image/jpeg' });

            const upRes = await axios.post('https://tmpfiles.org/api/v1/upload', form, {
                headers: form.getHeaders(),
                timeout: 30000
            });

            if (upRes.data && upRes.data.data && upRes.data.data.url) {
                imageUrl = upRes.data.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
            } else {
                throw new Error('Upload failed — no URL returned.');
            }
        } catch (e) {
            return reply('❌ Failed to upload image: ' + e.message);
        }
    } else if (text && text.trim().startsWith('http')) {
        imageUrl = text.trim();
    } else if (quoted && !isImage) {
        return reply(`❌ Please reply to an *image* (not video/audio/document).\n\nUsage: ${prefix + command}`);
    } else {
        return reply(`❌ Please reply to an image or provide an image URL.\n\nUsage: ${prefix + command}`);
    }

    if (!imageUrl) return reply('❌ Failed to get image URL for processing.');

    try {
        const response = await axios.get(
            `https://api.brokenvzn.de5.net/api/ai/hd?url=${encodeURIComponent(imageUrl)}`,
            { timeout: 120000, responseType: 'arraybuffer' }
        );

        const buffer = Buffer.from(response.data);

        if (buffer.length < 500) {
            try {
                const json = JSON.parse(buffer.toString());
                if (json.error) return reply('❌ API Error: ' + json.error);
                if (json.result) {
                    return await conn.sendMessage(
                        m.chat,
                        { image: { url: json.result }, caption: '✅ *HD Enhanced Image*\n\n_Powered by Zynex AI_' },
                        { quoted: m }
                    );
                }
            } catch {}
            return reply('❌ Unexpected response from HD API. Please try again.');
        }

        await conn.sendMessage(
            m.chat,
            { image: buffer, caption: '✅ *HD Enhanced Image*\n\n_Powered by Zynex AI_' },
            { quoted: m }
        );

    } catch (err) {
        if (err.response) {
            reply(`❌ HD API error (${err.response.status}): The enhancement service may be temporarily unavailable. Try again later.`);
        } else {
            reply('❌ Failed to enhance image: ' + err.message);
        }
    }
};

eagleplug.command = ['hd', 'upscale', 'enhance', 'remini'];
eagleplug.tags = ['ai'];
eagleplug.help = ['hd (reply to image)', 'hd <image url>'];

module.exports = eagleplug;
