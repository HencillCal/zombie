let eagleplug = async (m, { isOwner, reply, args, q, command, botNumber }) => {
  if (!isOwner) return reply(global.mess.owner);
  if (args.length < 1) return reply(`Example: ${command} on/off`);

  const db = global.db;
  const setting = db.data.settings[botNumber];

  if (command === 'onlygroup' || command === 'onlygc') {
    if (q === 'on') {
      setting.onlygrub = true;
      reply(`✅ Only Group mode *ON* — Bot will only respond in groups.`);
    } else if (q === 'off') {
      setting.onlygrub = false;
      reply(`❌ Only Group mode *OFF* — Bot responds everywhere.`);
    } else reply('Use on/off');

  } else if (command === 'onlypc') {
    if (q === 'on') {
      setting.onlypc = true;
      reply(`✅ Only Private mode *ON* — Bot will only respond in private chats.`);
    } else if (q === 'off') {
      setting.onlypc = false;
      reply(`❌ Only Private mode *OFF* — Bot responds everywhere.`);
    } else reply('Use on/off');

  } else if (command === 'unavailable') {
    if (q === 'on') {
      setting.online = true;
      reply(`✅ Unavailable mode *ON* — Bot will appear offline.`);
    } else if (q === 'off') {
      setting.online = false;
      reply(`❌ Unavailable mode *OFF* — Bot is available.`);
    } else reply('Use on/off');
  }
};

eagleplug.command = ['onlygroup', 'onlygc', 'onlypc', 'unavailable'];
eagleplug.tags = ['owner'];
eagleplug.help = ['onlygroup on/off', 'onlypc on/off', 'unavailable on/off'];

module.exports = eagleplug;
