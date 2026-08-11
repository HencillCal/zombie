const axios = require('axios');
const { S } = require('../library/lib/style');

const AI_EFFECTS = {
    remini: { label: 'Remini Enhance', api: 'remini', hint: 'Enhances photo quality using AI' },
    upscale: { label: 'AI Upscale', api: 'upscale', hint: 'Increases image resolution' },
    enhance: { label: 'AI Enhance', api: 'enhance', hint: 'Improves photo clarity' },
    hd: { label: 'HD Convert', api: 'hd', hint: 'Converts to HD quality' },
    cartoon: { label: 'Cartoonize', api: 'cartoon', hint: 'Converts photo to cartoon' },
    toanime: { label: 'To Anime', api: 'anime', hint: 'Converts photo to anime style' },
    tosketch: { label: 'To Sketch', api: 'sketch', hint: 'Converts to pencil sketch' },
    tooil: { label: 'Oil Painting', api: 'oil', hint: 'Converts to oil painting style' },
    towatercolor: { label: 'Watercolor', api: 'watercolor', hint: 'Converts to watercolor art' },
    toneon: { label: 'Neon Effect', api: 'neon', hint: 'Applies neon glow effect' },
    topixar: { label: 'Pixar Style', api: 'pixar', hint: 'Converts to Pixar animation style' },
    toghibli: { label: 'Ghibli Style', api: 'ghibli', hint: 'Converts to Studio Ghibli style' },
    tovintage: { label: 'Vintage', api: 'vintage', hint: 'Applies vintage photo effect' },
    tocyberpunk: { label: 'Cyberpunk', api: 'cyberpunk', hint: 'Applies cyberpunk aesthetic' },
    tocomic: { label: 'Comic Style', api: 'comic', hint: 'Converts to comic book style' },
    tofantasy: { label: 'Fantasy Art', api: 'fantasy', hint: 'Converts to fantasy art style' },
    topixel: { label: 'Pixel Art', api: 'pixel', hint: 'Converts to pixel art style' },
    imageedit: { label: 'AI Image Edit', api: 'edit', hint: 'Edit image with AI prompt' },
    editimg: { label: 'AI Edit Image', api: 'edit', hint: 'Edit image with AI prompt' },
    imgedit: { label: 'Image Edit', api: 'edit', hint: 'Edit image with AI prompt' },
};

let eagleplug = async (m, { conn, reply, command, q, prefix, quoted, mime }) => {
    const fx = AI_EFFECTS[command];
    if (!fx) return;

    const needsImage = !['imageedit', 'editimg', 'imgedit'].includes(command);
    if (!quoted && needsImage) return reply(S(`🎨 ${fx.label}`, [
        `*Usage:* Reply to an image with ${prefix}${command}`,
        `*What it does:* ${fx.hint}`,
    ]));

    if (!quoted && !q) return reply(S(`🎨 ${fx.label}`, [
        `*Usage:* ${prefix}${command} <prompt> (reply to image)`,
        `*What it does:* ${fx.hint}`,
    ]));

    const qMime = quoted ? ((quoted.msg || quoted).mimetype || mime || '') : '';
    if (needsImage && !/image/.test(qMime)) return reply(S(`⚠️ Image Required`, [`*Reason:* Reply to an image to use ${prefix}${command}`]));

    await reply(S(`⏳ Applying ${fx.label}...`, [`*Status:* Processing with AI...`]));

    try {
        let imgUrl = null;
        let uploadedUrl = null;

        if (quoted && /image/.test(qMime)) {
            const media = await quoted.download();
            const { TelegraPh } = require('../library/lib/function');
            uploadedUrl = await TelegraPh(media, 'image/jpeg').catch(() => null);
        }

        const params = { url: uploadedUrl || '', image: uploadedUrl || '', prompt: q || command };
        const res = await axios.post(`https://api.brokenvzn.de5.net/api/ai/${fx.api}`, params, { timeout: 120000 }).catch(() =>
            axios.get(`https://api.brokenvzn.de5.net/api/ai/${fx.api}`, { params, timeout: 120000 })
        );

        imgUrl = res.data?.result?.url || res.data?.url || res.data?.image || res.data?.result;

        if (!imgUrl || typeof imgUrl !== 'string') throw new Error('No image result from API');

        await conn.sendMessage(m.chat, {
            image: { url: imgUrl },
            caption: S(`✅ ${fx.label}`, [`*Status:* Effect applied successfully!`]),
        }, { quoted: m });
    } catch (e) {
        // Fallback: use popcat for some effects
        try {
            if (['cartoon', 'toanime', 'tosketch'].includes(command) && uploaded) {
                const fallback = await axios.get(`https://api.popcat.xyz/welcomecard`, { params: { text1: fx.label, text2: 'ZYNEX-MD', text3: 'Effect', background: uploaded }, responseType: 'arraybuffer', timeout: 30000 });
                await conn.sendMessage(m.chat, { image: Buffer.from(fallback.data), caption: S(`${fx.label}`, ['*Note:* Using fallback render']) }, { quoted: m });
                return;
            }
        } catch {}
        return reply(S('⚠️ Effect Failed', [
            `*Effect:* ${fx.label}`,
            `*Reason:* ${e.message}`,
            `*Tip:* API may be busy. Try again later.`,
        ]));
    }
};

eagleplug.help = ['imagefx'];
eagleplug.tags = ['ai'];
eagleplug.command = Object.keys(AI_EFFECTS);
module.exports = eagleplug;
