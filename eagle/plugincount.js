const fs = require('fs');
const path = require('path');

let eagleplug = async (m, { reply }) => {
  const pluginsDir = path.resolve(__dirname);
  const files = fs.readdirSync(pluginsDir).filter(f => f.endsWith('.js'));

  let totalCommands = 0;
  for (const file of files) {
    try {
      const plug = require(path.join(pluginsDir, file));
      if (Array.isArray(plug.command)) totalCommands += plug.command.length;
    } catch {}
  }

  reply(`🔌 Plugins: *${files.length}*\n⚡ Commands: *${totalCommands}*`);
};

eagleplug.command = ['plugincount', 'plugins', 'pluginlist'];
eagleplug.tags = ['info'];
eagleplug.help = ['plugincount'];

module.exports = eagleplug;
