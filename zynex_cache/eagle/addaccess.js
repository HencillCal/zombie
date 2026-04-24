const axios = require("axios");
 
let eagleplug = async (m, { isOwner, reply, text, addPremiumUser }) => {
  if (!isOwner) return reply(global.mess.owner);

  let user = m.mentionedJid && m.mentionedJid[0]
    ? m.mentionedJid[0].split('@')[0]
    : m.quoted && m.quoted.sender
      ? m.quoted.sender.split('@')[0].split(':')[0]
      : text
        ? text.replace(/[^\d]/g, '')
        : null;

  if (!user || user.length < 7) return reply(`*Example:*\n• Reply to their message + paddaccess\n• paddaccess @mention\n• paddaccess 254712345678`);

  addPremiumUser(user, 30);
  m.reply(`✅ *@${user}* now has premium access for 30 days.`, null, { mentions: [`${user}@s.whatsapp.net`] });
};
eagleplug.help = ['addaccess']
eagleplug.tags = ['addvip']
eagleplug.command = ['addaccess']
 
module.exports = eagleplug;
