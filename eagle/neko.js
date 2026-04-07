const axios = require('axios');
const { S } = require('../library/lib/style');

const NEKO_CMDS = ['woof', '8ball', 'goose', 'gecg', 'feed', 'avatar', 'fox_girl', 'lizard', 'spank', 'meow', 'tickle'];

let eagleplug = async (m, { conn, reply, command, from }) => {
    try {
        const { data } = await axios.get(`https://nekos.life/api/v2/img/${command}`);
        return conn.sendImageAsSticker(from, data.url, m, { packname: global.packname || 'ZYNEX-MD', author: global.author || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘' });
    } catch (e) {
        return reply(S('⚠️ Neko Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['neko'];
eagleplug.tags = ['anime'];
eagleplug.command = NEKO_CMDS;
module.exports = eagleplug;
