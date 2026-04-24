const fs = require('fs');
const path = require('path');
const pluginsDir = path.join(__dirname);

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  PLUGIN CONTROL  |  .plugincontrol
//  Owner only — shows plugin management menu
// ━━━━━tml━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
let eagleplug = async (m, { conn, text, reply, isOwner }) => {
    if (!isOwner) return reply(global.mess?.owner || '👑 Owner only.');

    const files = fs.readdirSync(pluginsDir).filter(f => f.endsWith('.js'));

    let teks = `📦 *Plugin Manager — ${global.botname || 'ZYNEX'}*\n`;
    teks += `━━━━━━━━━━━━━━━━━━━━━\n`;
    teks += `🔌 *Installed Plugins:* ${files.length}\n`;
    teks += `━━━━━━━━━━━━━━━━━━━━━\n`;
    files.forEach((f, i) => {
        teks += `${i + 1}. ${f}\n`;
    });
    teks += `━━━━━━━━━━━━━━━━━━━━━\n`;
    teks += `📖 *Commands:*\n`;
    teks += `• *.addplug* \`filename.js\` — Add plugin (quote code or .js file)\n`;
    teks += `• *.delplug* \`filename.js\` — Delete a plugin\n`;
    teks += `• *.getp* \`filename.js\` — View plugin source code\n`;
    teks += `• *.plugincontrol* — Show this menu`;

    return reply(teks);
};

eagleplug.command = ['plugincontrol', 'pluginmenu', 'plugmanager'];
eagleplug.tags = ['owner'];
eagleplug.help = ['plugincontrol'];

module.exports = eagleplug;
