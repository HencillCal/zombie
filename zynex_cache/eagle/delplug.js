const fs = require('fs');
const path = require('path');
const pluginsDir = path.join(__dirname);

// Protected core files that cannot be deleted
const PROTECTED_FILES = [
    'plugincontrol.js', 'addplug.js', 'delplug.js',
    'getplugin.js', 'listplug.js', 'menu.js'
];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  DELETE PLUGIN  |  .delplug <filename.js>
//  Owner only
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
let eagleplug = async (m, { conn, text, reply, isOwner }) => {
    if (!isOwner) return reply(global.mess?.owner || '👑 Owner only.');

    if (!text) return reply(
        '🗑️ *Delete Plugin Usage:*\n\n' +
        '`.delplug mycommand.js`\n\n' +
        '_Use `.listplugin` to see all installed plugins._'
    );

    const fileName = text.trim().endsWith('.js') ? text.trim().toLowerCase() : text.trim().toLowerCase() + '.js';
    const filePath = path.join(pluginsDir, fileName);

    // Safety check: don't allow deleting core files
    if (PROTECTED_FILES.includes(fileName)) {
        return reply(`🛡️ *${fileName}* is a protected core file and cannot be deleted.`);
    }

    if (!fs.existsSync(filePath)) {
        return reply(`❌ Plugin *${fileName}* not found.\n\n_Use .listplugin to see available plugins._`);
    }

    try {
        fs.unlinkSync(filePath);
        // Also clear require cache so it's fully removed
        const resolved = require.resolve(filePath);
        if (require.cache[resolved]) delete require.cache[resolved];
        return reply(`🗑️ Plugin *${fileName}* deleted successfully!`);
    } catch (err) {
        console.error('[DELPLUG]', err);
        return reply(`❌ Failed to delete plugin: ${err.message}`);
    }
};

eagleplug.command = ['delplug', 'delplugin', 'removeplug'];
eagleplug.tags = ['owner'];
eagleplug.help = ['delplug <filename.js>'];

module.exports = eagleplug;
