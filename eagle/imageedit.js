const axios = require('axios');

let eagleplug = async (m, { conn, text, reply, prefix, command, quoted }) => {
    if (!quoted && !text) return reply(`🎨 *AI Image Edit*\n\nEdit an image using AI with a text prompt.\n\n📝 Usage:\n• Reply to an image with: ${prefix + command} <prompt>\n• Example: ${prefix + command} add sunglasses`);

    let prompt = text;
    if (!prompt) return reply(`❌ Please provide a prompt describing the edit.\n\nExample: ${prefix + command} make it cartoon style`);

    let imageUrl = '';

    if (quoted && /image/.test(quoted.mimetype || '')) {
        try {
            await conn.sendMessage(m.chat, { react: { text: '🎨', key: m.key } });
            reply('⏳ Uploading image and processing edit...');

            const media = await conn.downloadMediaMessage(quoted);
            const FormData = require('form-data');
            const form = new FormData();
            form.append('file', media, { filename: 'image.jpg', contentType: 'image/jpeg' });

            const upRes = await axios.post('https://tmpfiles.org/api/v1/upload', form, {
                headers: form.getHeaders(),
                timeout: 30000
            });

            if (upRes.data && upRes.data.data && upRes.data.data.url) {
                imageUrl = upRes.data.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
            }
        } catch (e) {
            return reply('❌ Failed to upload image: ' + e.message);
        }
    } else {
        return reply(`❌ Please reply to an image with: ${prefix + command} <prompt>`);
    }

    if (!imageUrl) return reply('❌ Failed to get image URL.');

    try {
        const { data } = await axios.get(`https://api.brokenvzn.de5.net/api/ai/edit?url=${encodeURIComponent(imageUrl)}&prompt=${encodeURIComponent(prompt)}`, {
            timeout: 60000,
            responseType: 'arraybuffer'
        });

        const contentType = typeof data === 'object' && !Buffer.isBuffer(data) ? 'json' : 'image';

        if (contentType === 'json') {
            const json = JSON.parse(Buffer.from(data).toString());
            if (json.status && json.result) {
                await conn.sendMessage(m.chat, { image: { url: json.result }, caption: `🎨 *Edited with:* ${prompt}` }, { quoted: m });
            } else {
                reply('❌ ' + (json.error || 'Failed to edit image.'));
            }
        } else {
            const buffer = Buffer.from(data);
            if (buffer.length < 1000) {
                const text = buffer.toString();
                try {
                    const json = JSON.parse(text);
                    if (json.error) return reply('❌ ' + json.error);
                    if (json.result) {
                        return await conn.sendMessage(m.chat, { image: { url: json.result }, caption: `🎨 *Edited with:* ${prompt}` }, { quoted: m });
                    }
                } catch {}
            }
            await conn.sendMessage(m.chat, { image: buffer, caption: `🎨 *Edited with:* ${prompt}` }, { quoted: m });
        }
    } catch (err) {
        reply('❌ Failed to edit image: ' + err.message);
    }
};

eagleplug.command = ['imageedit'];
eagleplug.tags = ['ai'];
eagleplug.help = ['imageedit <prompt>'];

module.exports = eagleplug;
