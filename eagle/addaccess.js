const axios = require("axios");
 
let eagleplug = async (m, { isOwner,reply,text,addPremiumUser }) => {
  if (!isOwner) return reply(mess.owner);
  if (!text) return reply("Example: /addacces (number)");

  let user = text.replace(/[^\d]/g, "");
  addPremiumUser(user, 30);
  m.reply(`Yah user ${user} has now got the access`);
};
eagleplug.help = ['addaccess']
eagleplug.tags = ['addvip']
eagleplug.command = ['addaccess']
 
module.exports = eagleplug;