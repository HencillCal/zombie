const axios = require("axios");
 
let eagleplug = async (m, { isOwner, reply, text, delPremiumUser }) => {
  if (!isOwner) return reply(global.mess.owner);

  let user = m.mentionedJid && m.mentionedJid[0]
    ? m.mentionedJid[0].split('@')[0]
    : m.quoted && m.quoted.sender
      ? m.quoted.sender.split('@')[0].split(':')[0]
      : text
        ? text.replace(/[^\d]/g, '')
        : null;

  if (!user || user.length < 7) return reply(`*Example:*\n• Reply to their message + pdelaccess\n• pdelaccess @mention\n• pdelaccess 254712345678`);

  let removed = delPremiumUser(user);
  reply(removed
    ? `✅ *@${user}* removed from premium access.`
    : `❌ *@${user}* is not a premium user.`);
};
eagleplug.help = ['delaccess']
eagleplug.tags = ['delvip']
eagleplug.command = ['delaccess']
 
module.exports = eagleplug;
