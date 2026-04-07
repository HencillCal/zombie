const axios = require('axios');
const { S } = require('../library/lib/style');

const WAIFU_CMDS = ['cry', 'hug', 'pat', 'lick', 'kiss', 'bite', 'yeet', 'bully', 'bonk', 'wink', 'poke', 'nom', 'slap', 'smile', 'wave', 'awoo', 'blush', 'smug', 'glomp', 'happy', 'dance', 'cringe', 'cuddle', 'highfive', 'shinobu', 'handhold', 'kill', 'spank', 'tickle'];
const NEKO_CMDS = ['feed', 'fox_girl', 'meow', 'woof', 'lizard', 'avatar', 'goose'];

const MSGS = {
    hug: (s, t) => `${s} gave ${t} a warm hug 🤗`, kiss: (s, t) => `${s} kissed ${t} 😘`,
    slap: (s, t) => `${s} slapped ${t} 👋`, pat: (s, t) => `${s} patted ${t} 🥺`,
    cuddle: (s, t) => `${s} is cuddling with ${t} 💞`, bite: (s, t) => `${s} bit ${t} 😬`,
    lick: (s, t) => `${s} licked ${t} 👅`, bonk: (s, t) => `${s} bonked ${t} 🔨`,
    poke: (s, t) => `${s} poked ${t} 👉`, wink: (s) => `${s} winked 😉`,
    wave: (s) => `${s} waved 👋`, nom: (s) => `${s} is nomming 😋`,
    highfive: (s, t) => `${s} high-fived ${t} ✋`, handhold: (s, t) => `${s} is holding ${t}'s hand 🤝`,
    dance: (s) => `${s} is dancing 💃`, cringe: (s) => `${s} is cringing 😬`,
    blush: (s) => `${s} is blushing 😳`, smile: (s) => `${s} smiled 😊`,
    happy: (s) => `${s} is happy 😄`, bully: (s, t) => `${s} bullied ${t} 😈`,
    tickle: (s, t) => `${s} tickled ${t} 🤣`, spank: (s, t) => `${s} spanked ${t} 🍑`,
    shinobu: (s) => `${s} is Shinobu 🗡️`, cry: (s) => `${s} is crying 😭`,
    feed: (s, t) => `${s} is feeding ${t} 🍜`, meow: (s) => `${s} says meow 🐱`,
    woof: (s) => `${s} says woof 🐶`, lizard: (s) => `A lizard for ${s} 🦎`,
    kill: (s, t) => `${s} killed ${t} 💀`, fox_girl: (s) => `${s} is a fox girl 🦊`,
    goose: (s) => `${s} summoned a goose 🦆`, avatar: (s) => `Avatar time for ${s} 🖼️`,
    yeet: (s, t) => `${s} yeeted ${t} into the void 🌀`, smug: (s) => `${s} is being smug 😏`,
    glomp: (s, t) => `${s} glomped ${t} 💥`, awoo: (s) => `${s} howls! Awoo! 🐺`,
};

let eagleplug = async (m, { conn, reply, command, from, sender, pushname }) => {
    const targetMsg = m.quoted;
    const targetName = targetMsg ? (targetMsg?.pushname || targetMsg?.sender?.split('@')[0] || 'them') : 'everyone';
    const senderName = pushname || sender.split('@')[0];
    const msg = (MSGS[command] || ((s, t) => `${s} used ${command} on ${t}`))(senderName, targetName);

    try {
        let gifUrl = null;
        if (NEKO_CMDS.includes(command)) {
            const r = await axios.get(`https://nekos.life/api/v2/img/${command}`, { timeout: 15000 });
            gifUrl = r.data?.url;
        } else {
            const r = await axios.get(`https://api.waifu.pics/sfw/${command}`, { timeout: 15000 }).catch(async () =>
                axios.get(`https://nekos.best/api/v2/${command}`, { timeout: 15000 })
            );
            gifUrl = r.data?.url || r.data?.results?.[0]?.url;
        }
        if (!gifUrl) throw new Error('No GIF found');
        const caption = `╭══〘 *${command.toUpperCase()}* 〙═⊷\n┃❍ ${msg}\n╰══════════════════`;
        await conn.sendMessage(from, { video: { url: gifUrl }, gifPlayback: true, caption }, { quoted: m });
    } catch (e) {
        return reply(`${msg}\n\n_(GIF unavailable)_`);
    }
};

eagleplug.help = ['anime'];
eagleplug.tags = ['fun'];
eagleplug.command = [...WAIFU_CMDS, ...NEKO_CMDS];
module.exports = eagleplug;
