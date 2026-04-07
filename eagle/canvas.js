const axios = require('axios');
const { S } = require('../library/lib/style');

const POPCAT = 'https://api.popcat.xyz';

const FX_MAP = {
    blur: '/blur?image=', greyscale: '/greyscale?image=', grayscale: '/greyscale?image=',
    invert: '/invert?image=', flip: '/flip?image=', rotate: '/rotate?image=&angle=90',
    pixelate: '/pixelate?image=', brightness: '/brightness?image=&brightness=50',
    contrast: '/contrast?image=&contrast=50', sepia: '/sepia?image=',
    posterize: '/posterize?image=&levels=5', wanted: '/wanted?image=',
    gun: '/gun?image=', clown: '/clown?image=', jokeoverhead: '/jokeoverhead?image=',
    ad: '/ad?image=', drip: '/drip?image=', petgif: '/petpet?image=',
};

let eagleplug = async (m, { conn, reply, command, args, prefix, quoted, mime, from, sender }) => {

    if (command === 'canvas') {
        const list = Object.keys(FX_MAP).filter(k => k !== 'grayscale').map(k => `┃❍ ${prefix}${k}`).join('\n');
        return reply(`╭══〘 *🎨 CANVAS EFFECTS* 〙═⊷\n${list}\n╰══════════════════`);
    }

    // Get target image
    let imgUrl = null;

    if (quoted) {
        const qMime = (quoted.msg || quoted).mimetype || mime || '';
        if (/image/.test(qMime)) {
            try {
                const media = await quoted.download();
                const { TelegraPh } = require('../library/lib/function');
                imgUrl = await TelegraPh(media, 'image/jpeg').catch(() => null);
            } catch (_) {}
        }
    }

    if (!imgUrl) {
        try {
            imgUrl = await conn.profilePictureUrl(sender, 'image');
        } catch {
            imgUrl = global.thumb;
        }
    }

    const fx = FX_MAP[command];
    if (!fx) return reply(S('⚠️ Unknown Effect', [`*Command:* ${command}`, `*Tip:* Use ${prefix}canvas to see all effects`]));

    await reply(S('⏳ Applying Effect...', [`*Effect:* ${command}`, `*Status:* Processing image...`]));

    try {
        let endpoint;
        if (command === 'rotate' && args[0]) {
            endpoint = `${POPCAT}/rotate?image=${encodeURIComponent(imgUrl)}&angle=${args[0]}`;
        } else if (command === 'brightness' && args[0]) {
            endpoint = `${POPCAT}/brightness?image=${encodeURIComponent(imgUrl)}&brightness=${args[0]}`;
        } else if (command === 'contrast' && args[0]) {
            endpoint = `${POPCAT}/contrast?image=${encodeURIComponent(imgUrl)}&contrast=${args[0]}`;
        } else {
            endpoint = `${POPCAT}${fx}${encodeURIComponent(imgUrl)}`;
        }

        const res = await axios.get(endpoint, { responseType: 'arraybuffer', timeout: 30000 });
        const isGif = command === 'petgif';
        await conn.sendMessage(from, {
            [isGif ? 'video' : 'image']: Buffer.from(res.data),
            ...(isGif ? { gifPlayback: true } : {}),
            caption: S(`🎨 ${command.charAt(0).toUpperCase() + command.slice(1)}`, ['*Status:* Effect applied!']),
        }, { quoted: m });
    } catch (e) {
        return reply(S('⚠️ Effect Failed', [`*Effect:* ${command}`, `*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['canvas'];
eagleplug.tags = ['canvas'];
eagleplug.command = [...Object.keys(FX_MAP), 'canvas'];
module.exports = eagleplug;
