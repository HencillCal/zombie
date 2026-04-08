let eagleplug = async (m, { isOwner, reply, args, botNumber }) => {
  if (!isOwner) return reply(global.mess.owner);

  const db = global.db;
  const setting = db.data.settings[botNumber];

  if (!args[0]) {
    const state = setting.welcome ? '✅ ON' : '❌ OFF';
    return reply(`🌟 *Welcome/Goodbye (Global)*\n\nStatus: *${state}*\n\nUsage:\n• welcome on\n• welcome off`);
  }

  if (args[0] === 'on') {
    if (setting.welcome && setting.goodbye) return reply('Welcome & Goodbye notifications are already active globally.');
    setting.welcome = true;
    setting.goodbye = true;
    reply('✅ Welcome & Goodbye notifications activated globally for all groups!');
  } else if (args[0] === 'off') {
    if (!setting.welcome && !setting.goodbye) return reply('Welcome & Goodbye notifications are already deactivated globally.');
    setting.welcome = false;
    setting.goodbye = false;
    reply('❌ Welcome & Goodbye notifications deactivated globally for all groups.');
  } else {
    reply('Command not recognized. Use "on" to activate or "off" to deactivate.');
  }
};

eagleplug.command = ['welcome', 'welcometoggle'];
eagleplug.tags = ['owner'];
eagleplug.help = ['welcome on/off'];

module.exports = eagleplug;
