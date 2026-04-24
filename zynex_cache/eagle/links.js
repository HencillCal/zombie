const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, sendBtn, prefix }) => {
    const botName  = global.botname   || '𝘇𝘆𝗻𝗲𝘅-𝗺𝗱';
    const ownerName = global.ownername || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘';

    const body =
`╭══〘 *🔗 Official Links* 〙═⊷
┃❍ *Bot:* ${botName}
┃❍ *Owner:* ${ownerName}
┃❍ *Website:* website.lordeagle.tech
┃❍ *Telegram:* t.me/Eagle1591
╰══════════════════⊷`;

    return sendBtn('🔗 Official Links', body, [
        { id: `${prefix}menu`, text: '🏠 Main Menu' },
        { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '🌐 Website', url: 'https://website.lordeagle.tech' }) },
        { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📡 Telegram Channel', url: 'https://t.me/Eagle1591' }) },
    ], ownerName);
};

eagleplug.help = ['links'];
eagleplug.tags = ['main'];
eagleplug.command = ['links', 'about'];
module.exports = eagleplug;
