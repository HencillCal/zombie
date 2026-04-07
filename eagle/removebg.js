const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, prefix, quoted, mime }) => {
    if (!quoted) return reply(S('🖼️ Remove Background', [
        `*Usage:* Reply to an image with ${prefix}${command}`,
        `*Supports:* JPG, PNG, WEBP`,
    ]));
    if (!/image/.test(mime)) return reply(S('⚠️ Not an Image', ['*Reason:* Please reply to an image.']));

    await reply(S('⏳ Processing...', ['*Status:* Removing background...']));
    try {
        const media = await quoted.download();
        const base64 = media.toString('base64');
        const res = await axios.post('https://apiskeith.top/tools/removebg', { image: base64 }, { timeout: 60000 });
        const url = res.data?.result || res.data?.url || res.data?.image;
        if (!url) throw new Error('No result from API');
        await conn.sendMessage(m.chat, {
            image: { url },
            caption: S('✅ Background Removed', ['*Status:* Done!', '*Tip:* Save the image for use']),
        }, { quoted: m });
    } catch (e) {
        try {
            const quoted2 = m.quoted || m;
            const media2 = await quoted2.download();
            const formData = new FormData();
            const blob = new Blob([media2], { type: 'image/png' });
            formData.append('image_file', blob, 'image.png');
            const r2 = await axios.post('https://api.remove.bg/v1.0/removebg', formData, {
                headers: { 'X-Api-Key': 'DEMO' },
                responseType: 'arraybuffer',
                timeout: 30000,
            });
            await conn.sendMessage(m.chat, { image: Buffer.from(r2.data), caption: '✅ Background removed!' }, { quoted: m });
        } catch (e2) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`, '*Tip:* Make sure the image has a clear subject']));
        }
    }
};

eagleplug.help = ['removebg'];
eagleplug.tags = ['tool'];
eagleplug.command = ['removebg', 'rmbg'];
module.exports = eagleplug;
