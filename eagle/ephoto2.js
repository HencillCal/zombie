const axios = require('axios');
const { S } = require('../library/lib/style');

const EPHOTO_EFFECTS = {
    glithtext: { label: 'Glitch Text', endpoint: 'glitch', type: 'text' },
    lighteffects: { label: 'Light Effects', endpoint: 'light', type: 'text' },
    writetext: { label: 'Write Text', endpoint: 'write', type: 'text' },
    advancedglow: { label: 'Advanced Glow', endpoint: 'glow', type: 'text' },
    typographytext: { label: 'Typography', endpoint: 'typography', type: 'text' },
    pixelglitch: { label: 'Pixel Glitch', endpoint: 'pixelglitch', type: 'text' },
    neonglitch: { label: 'Neon Glitch', endpoint: 'neon', type: 'text' },
    flagtext: { label: 'Flag Text', endpoint: 'flag', type: 'text' },
    flag3dtext: { label: '3D Flag Text', endpoint: 'flag3d', type: 'text' },
    deletingtext: { label: 'Deleting Text', endpoint: 'delete', type: 'text' },
    blackpinkstyle: { label: 'Black Pink Style', endpoint: 'blackpink', type: 'text' },
    glowingtex: { label: 'Glowing Text', endpoint: 'glowing', type: 'text' },
    underwater: { label: 'Underwater Effect', endpoint: 'underwater', type: 'image' },
    logomaker: { label: 'Logo Maker', endpoint: 'logo', type: 'text' },
    cartoonstyle: { label: 'Cartoon Style', endpoint: 'cartoon', type: 'image' },
    papercutstyle: { label: 'Paper Cut Style', endpoint: 'papercut', type: 'text' },
    watercolortext: { label: 'Watercolor Text', endpoint: 'watercolor', type: 'text' },
    effectclouds: { label: 'Cloud Effects', endpoint: 'clouds', type: 'text' },
    blackpinklogo: { label: 'Black Pink Logo', endpoint: 'bplogo', type: 'text' },
    gradienttext: { label: 'Gradient Text', endpoint: 'gradient', type: 'text' },
    luxurygold: { label: 'Luxury Gold', endpoint: 'gold', type: 'text' },
    sandsummer: { label: 'Sand Summer', endpoint: 'sand', type: 'text' },
    multicoloredneon: { label: 'Multicolored Neon', endpoint: 'multineon', type: 'text' },
    galaxywallpaper: { label: 'Galaxy Wallpaper', endpoint: 'galaxy', type: 'image' },
    '1917style': { label: '1917 Style', endpoint: '1917', type: 'image' },
    galaxystyle: { label: 'Galaxy Style', endpoint: 'galaxystyle', type: 'text' },
    royaltext: { label: 'Royal Text', endpoint: 'royal', type: 'text' },
    freecreate: { label: 'Free Create', endpoint: 'free', type: 'text' },
};

let eagleplug = async (m, { conn, reply, command, q, args, prefix, quoted, mime }) => {
    const effect = EPHOTO_EFFECTS[command];
    if (!effect) return;

    const isImage = effect.type === 'image';

    if (!isImage && !q) return reply(S(`✨ ${effect.label}`, [
        `*Usage:* ${prefix}${command} <text>`,
        `*Example:* ${prefix}${command} EAGLE`,
    ]));

    if (isImage && !quoted && !q) return reply(S(`✨ ${effect.label}`, [
        `*Usage:* Reply to an image with ${prefix}${command}`,
        `*Or:* ${prefix}${command} <search term>`,
    ]));

    await reply(S('⏳ Applying Effect...', [`*Effect:* ${effect.label}`, `*Status:* Processing...`]));

    try {
        let imgUrl = null;
        let params = {};

        if (isImage && quoted && /image/.test(mime)) {
            const media = await quoted.download();
            const { TelegraPh } = require('../library/lib/function');
            const uploadedUrl = await TelegraPh(media, 'image/jpeg').catch(() => null);
            params = { url: uploadedUrl, image: uploadedUrl };
        } else {
            params = { text: q, q };
        }

        const res = await axios.get(`https://api.brokenvzn.de5.net/api/ephoto/${effect.endpoint}`, { params, timeout: 60000 });
        imgUrl = res.data?.result?.url || res.data?.url || res.data?.image || res.data?.link;

        if (!imgUrl) throw new Error('No result from API');

        await conn.sendMessage(m.chat, {
            image: { url: imgUrl },
            caption: S(`✨ ${effect.label}`, [`*Status:* Effect applied!`]),
        }, { quoted: m });
    } catch (e) {
        try {
            const fallbackUrl = `https://api.popcat.xyz/welcomecard?background=https://files.catbox.moe/xwugjv.jpg&text1=${encodeURIComponent(q || effect.label)}&text2=${encodeURIComponent('𝗭𝗬𝗡𝗘𝗫-𝗠𝗗')}&text3=${encodeURIComponent(command)}`;
            await conn.sendMessage(m.chat, {
                image: { url: fallbackUrl },
                caption: S(`✨ ${effect.label}`, [`*Note:* Using fallback style`]),
            }, { quoted: m });
        } catch {
            return reply(S('⚠️ Effect Failed', [`*Effect:* ${effect.label}`, `*Reason:* ${e.message}`, `*Tip:* API may be unavailable`]));
        }
    }
};

eagleplug.help = ['ephoto'];
eagleplug.tags = ['ephoto'];
eagleplug.command = Object.keys(EPHOTO_EFFECTS);
module.exports = eagleplug;
