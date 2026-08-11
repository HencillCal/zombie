const axios = require('axios');
const FormData = require('form-data');

// ── preset style prompts ──────────────────────────────────────────────────────
const PRESETS = {
    cartoon:    'convert to a cartoon illustration style with bold outlines and vivid colors',
    anime:      'convert to anime art style with detailed shading and expressive eyes',
    sketch:     'convert to a detailed pencil sketch drawing in black and white',
    oil:        'convert to an oil painting with rich brush strokes and deep colors',
    watercolor: 'convert to a soft watercolor painting with gentle color washes',
    neon:       'apply a neon glow effect with vibrant cyberpunk neon lights on dark background',
    pixar:      'convert to Pixar 3D animation style with smooth shading and expressive characters',
    ghibli:     'convert to Studio Ghibli animation style with soft colors and hand-drawn look',
    vintage:    'apply a vintage film look with faded colors, grain, and warm tones',
    cyberpunk:  'apply a cyberpunk aesthetic with neon colors, rain reflections and futuristic city feel',
    hd:         'enhance the image to ultra high definition, sharpen details and improve clarity',
    enhance:    'enhance image quality, fix lighting, improve colors and remove noise',
    blur:       'apply a beautiful bokeh background blur keeping the subject sharp',
    comic:      'convert to a comic book panel style with halftone dots and speech bubble look',
    dark:       'apply a dramatic dark moody edit with deep shadows and cool tones',
    bright:     'make the image brighter, more vivid and increase contrast',
    summer:     'apply a warm sunny summer look with golden tones and soft light',
    winter:     'apply a cold winter look with cool blue tones and frosty feel',
    night:      'convert to a night scene with dark blue sky, moon light and city lights',
    fantasy:    'convert to a magical fantasy art style with glowing particles and ethereal colors',
    pixel:      'convert to pixel art style with retro 8-bit aesthetic',
    mosaic:     'convert to a colorful mosaic tile art style',
};

const PRESET_LIST = Object.keys(PRESETS)
    .map((k, i) => `┃${i + 1 < 10 ? ' ' + (i + 1) : i + 1}. *${k}*`)
    .join('\n');

// ── upload image to tmpfiles.org → return direct URL ─────────────────────────
const uploadImage = async (buffer) => {
    const form = new FormData();
    form.append('file', buffer, { filename: 'image.jpg', contentType: 'image/jpeg' });
    const res = await axios.post('https://tmpfiles.org/api/v1/upload', form, {
        headers: form.getHeaders(),
        timeout: 30000,
    });
    const url = res?.data?.data?.url;
    if (!url) throw new Error('Upload failed: no URL returned');
    return url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
};

// ── call the imageedit API and return result image buffer / url ───────────────
const callEditApi = async (imageUrl, prompt) => {
    const apiUrl = `https://api.brokenvzn.de5.net/api/ai/edit?url=${encodeURIComponent(imageUrl)}&prompt=${encodeURIComponent(prompt)}`;
    const res = await axios.get(apiUrl, { timeout: 90000, responseType: 'arraybuffer' });
    const buf = Buffer.from(res.data);

    // check if response is JSON
    if (buf.length < 5000) {
        try {
            const json = JSON.parse(buf.toString());
            if (json.result) return { type: 'url', value: json.result };
            if (json.error) throw new Error(json.error);
        } catch (e) {
            if (e.message && !e.message.startsWith('JSON')) throw e;
        }
    }
    return { type: 'buffer', value: buf };
};

// ── plugin ────────────────────────────────────────────────────────────────────
let eagleplug = async (m, { conn, text, reply, prefix, command, quoted }) => {

    // ── show help if no args and no quoted image ───────────────────────────────
    if (!quoted && !text) return reply(
        `╭══〘 *🦅 EAGLE EDIT* 〙═⊷\n` +
        `┃ AI-powered image editor\n` +
        `┃\n` +
        `┃ *Usage:*\n` +
        `┃ Reply to an image + ${prefix}eagleedit <style/prompt>\n` +
        `┃\n` +
        `┃ *Preset styles:*\n` +
        PRESET_LIST + '\n' +
        `┃\n` +
        `┃ *Custom prompt:*\n` +
        `┃ ${prefix}eagleedit make it rainy night\n` +
        `┃ ${prefix}eagleedit add sunglasses and a hat\n` +
        `┃ ${prefix}eagleedit remove background\n` +
        `╰══════════════════⊷\n\n` +
        `💡 *Tip:* Send any image quoted then type a style name or describe what you want.`
    );

    // ── need a quoted image ────────────────────────────────────────────────────
    if (!quoted || !/image/.test(quoted.mimetype || '')) {
        return reply(`❌ Please *reply to an image* with a style or prompt.\n\nExample:\n${prefix}eagleedit cartoon\n${prefix}eagleedit make it anime style`);
    }

    // ── resolve prompt ─────────────────────────────────────────────────────────
    const key   = (text || '').trim().toLowerCase();
    const prompt = PRESETS[key] || text?.trim();

    if (!prompt) return reply(
        `❌ Please specify a style or prompt.\n\n*Presets:* ${Object.keys(PRESETS).join(', ')}\n\nOr write any custom prompt.`
    );

    // ── react + status ─────────────────────────────────────────────────────────
    await conn.sendMessage(m.chat, { react: { text: '🎨', key: m.key } }).catch(() => {});
    await reply(`⏳ Processing *${PRESETS[key] ? key : 'custom edit'}*... This may take up to 60 seconds.`);

    try {
        // download quoted image
        const mediaBuf = await conn.downloadMediaMessage(quoted);

        // upload to get a public URL
        let imageUrl;
        try {
            imageUrl = await uploadImage(mediaBuf);
        } catch (e) {
            return reply('❌ Failed to upload image: ' + e.message);
        }

        // call AI edit API
        let result;
        try {
            result = await callEditApi(imageUrl, prompt);
        } catch (e) {
            return reply('❌ AI edit failed: ' + (e.message || 'Unknown error'));
        }

        const caption = `🦅 *Eagle Edit — ${PRESETS[key] ? key.toUpperCase() : 'Custom'}*\n📝 _${PRESETS[key] || prompt}_`;

        if (result.type === 'url') {
            await conn.sendMessage(m.chat, {
                image: { url: result.value },
                caption,
            }, { quoted: m });
        } else {
            await conn.sendMessage(m.chat, {
                image: result.value,
                caption,
                mimetype: 'image/jpeg',
            }, { quoted: m });
        }

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});

    } catch (err) {
        console.error('[EAGLEEDIT]', err?.message || err);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        reply('❌ Eagle Edit error: ' + (err?.message || 'Unknown error'));
    }
};

eagleplug.command = [
    'eagleedit', 'imgedit', 'aiedit', 'photoedit',
    // quick preset aliases
    'cartoon', 'toanime', 'tosketch', 'tooil', 'towatercolor',
    'toneon', 'topixar', 'toghibli', 'tovintage', 'tocyberpunk',
    'tocomic', 'tofantasy', 'topixel',
];
eagleplug.tags = ['ai'];
eagleplug.help = ['eagleedit <style or prompt> (reply to image)', 'cartoon', 'toanime', 'tosketch'];

module.exports = eagleplug;
