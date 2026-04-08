let eagleplug = async (m, { isOwner, reply, conn, command }) => {
  if (!m.isGroup) return reply(global.mess.group);
  if (!isOwner) return reply(global.mess.owner);

  const durations = {
    'disp-1': { secs: 1 * 24 * 3600, label: '24 hours' },
    'disp-7': { secs: 7 * 24 * 3600, label: '7 days' },
    'disp-90': { secs: 90 * 24 * 3600, label: '90 days' },
    'disp-off': { secs: 0, label: null },
  };

  const setting = durations[command];
  if (!setting) return reply('Unknown disappearing message option.');

  await conn.groupToggleEphemeral(m.chat, setting.secs);
  if (setting.label) {
    reply(`✅ Disappearing messages turned *ON* for *${setting.label}*!`);
  } else {
    reply(`❌ Disappearing messages turned *OFF*!`);
  }
};

eagleplug.command = ['disp-1', 'disp-7', 'disp-90', 'disp-off'];
eagleplug.tags = ['group'];
eagleplug.help = ['disp-1', 'disp-7', 'disp-90', 'disp-off'];

module.exports = eagleplug;
