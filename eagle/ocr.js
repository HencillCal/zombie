const axios = require('axios');
const FormData = require('form-data');

let eagleplug = async (m, { conn, reply, quoted }) => {
    const img = m.quoted || m;
    const mime = (img.msg || img).mimetype || '';
    if (!mime.startsWith('image/')) {
        return reply(`❌ Reply to an image to read text from it.\n> Usage: reply an image then type *.ocr*`);
    }

    await conn.sendMessage(m.chat, { react: { text: '🔍', key: m.key } });

    try {
        const buf = await img.download();

        const form = new FormData();
        form.append('base64Image', 'data:image/jpeg;base64,' + buf.toString('base64'));
        form.append('language', 'eng');
        form.append('isOverlayRequired', 'false');
        form.append('detectOrientation', 'true');
        form.append('scale', 'true');
        form.append('OCREngine', '2');

        const res = await axios.post('https://api.ocr.space/parse/image', form, {
            headers: { ...form.getHeaders(), apikey: 'helloworld' },
            timeout: 20000,
        });

        const parsed = res.data?.ParsedResults?.[0]?.ParsedText?.trim();
        if (!parsed) return reply(`⚠️ No text found in the image.`);

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        reply(
            `╭══〘 *🔍 OCR RESULT* 〙═⊷\n` +
            `┃\n${parsed}\n┃\n` +
            `╰══════════════════⊷`
        );
    } catch (e) {
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        reply(`❌ OCR failed: ${e.message}`);
    }
};

eagleplug.command = ['ocr', 'readtext', 'imgtext', 'scantext'];
eagleplug.tags = ['tool'];
eagleplug.help = ['ocr (reply image)'];
module.exports = eagleplug;
