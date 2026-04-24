const axios = require('axios');

const waifuCmds = [
  'cry', 'kill', 'hug', 'pat', 'lick', 'kiss', 'bite', 'yeet', 'bully', 'bonk',
  'wink', 'poke', 'nom', 'slap', 'smile', 'wave', 'awoo', 'blush', 'smug', 'glomp',
  'happy', 'dance', 'cringe', 'cuddle', 'highfive', 'shinobu', 'handhold'
];

const nekosCmds = ['woof', '8ball', 'goose', 'gecg', 'feed', 'avatar', 'fox_girl', 'lizard', 'spank', 'meow', 'tickle'];

let eagleplug = async (m, { command, conn, reply }) => {
  try {
    let url;
    if (waifuCmds.includes(command)) {
      const { data } = await axios.get(`https://api.waifu.pics/sfw/${command}`);
      url = data.url;
    } else if (nekosCmds.includes(command)) {
      const { data } = await axios.get(`https://nekos.life/api/v2/img/${command}`);
      url = data.url;
    }
    if (!url) return reply('❌ No image found.');
    await conn.sendImageAsSticker(m.chat, url, m, { packname: global.packname || 'ZYNEX', author: global.author || 'ZYN' });
  } catch (e) {
    reply('❌ Failed to fetch reaction: ' + (e.message || 'Unknown error'));
  }
};

eagleplug.command = [...waifuCmds, ...nekosCmds];
eagleplug.tags = ['fun'];
eagleplug.help = ['hug', 'kiss', 'slap', 'bonk', 'cry', 'woof', '8ball', 'meow'];

module.exports = eagleplug;
