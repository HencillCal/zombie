const axios = require('axios');
const { S } = require('../library/lib/style');

const WAIFU_CMDS = ['cry', 'hug', 'pat', 'lick', 'kiss', 'bite', 'yeet', 'bully', 'bonk', 'wink', 'poke', 'nom', 'slap', 'smile', 'wave', 'awoo', 'blush', 'smug', 'glomp', 'happy', 'dance', 'cringe', 'cuddle', 'highfive', 'shinobu', 'handhold', 'kill'];

let eagleplug = async (m, { conn, reply, command, from }) => {
    try {
        const { data } = await axios.get(`https://api.waifu.pics/sfw/${command}`);
        return conn.sendImageAsSticker(from, data.url, m, { packname: global.packname || 'ZYNEX-MD', author: global.author || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘' });
    } catch (e) {
        return reply(S('⚠️ Anime Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['anime'];
eagleplug.tags = ['anime'];
eagleplug.command = WAIFU_CMDS;
module.exports = eagleplug;
