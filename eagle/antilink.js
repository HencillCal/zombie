let eagleplug = async (m, { conn, text, reply, isOwner, isAdmins, command, chatFrom }) => {
  if (!m.isGroup) return reply(global.mess.OnlyGrup);
  if (!isAdmins && !isOwner) return reply(global.mess.admin);

  if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
  let chat = global.db.data.chats[chatFrom];

  if (command === 'antilink') {
    if (!text) return reply(`🔗 *Anti-Link*\n\nStatus: *${chat.antilink ? 'ON' : 'OFF'}*\n\nUsage: .antilink on/off`);
    if (text.toLowerCase() === 'on') {
      chat.antilink = true;
      reply('✅ *Anti-Link is now ON.* Links from non-admins will be deleted.');
    } else if (text.toLowerCase() === 'off') {
      chat.antilink = false;
      reply('❌ *Anti-Link is now OFF.*');
    } else reply('Usage: .antilink on/off');

  } else if (command === 'antilinkgc') {
    if (!text) return reply(`🔗 *Anti-Link GC*\n\nStatus: *${chat.antilinkgc ? 'ON' : 'OFF'}*\n\nUsage: .antilinkgc on/off`);
    if (text.toLowerCase() === 'on') {
      chat.antilinkgc = true;
      reply('✅ *Anti-Link GC is now ON.* Group invite links from non-admins will be deleted.');
    } else if (text.toLowerCase() === 'off') {
      chat.antilinkgc = false;
      reply('❌ *Anti-Link GC is now OFF.*');
    } else reply('Usage: .antilinkgc on/off');
  }
};

eagleplug.command = ['antilink', 'antilinkgc'];
eagleplug.tags = ['group'];
eagleplug.help = ['antilink on/off', 'antilinkgc on/off'];

module.exports = eagleplug;
