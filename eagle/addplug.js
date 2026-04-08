const fs = require('fs');
const path = require('path');
const pluginsDir = path.join(__dirname);

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  ADD PLUGIN  |  .addplug <filename.js>
//  Owner only — quote JS code or .js file
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
let eagleplug = async (m, { conn, text, reply, isOwner }) => {
    if (!isOwner) return reply(global.mess?.owner || '👑 Owner only.');

    if (!text) return reply(
        '📦 *Add Plugin Usage:*\n\n' +
        '1️⃣ Quote a message with JS code:\n' +
        '   `.addplug mycommand.js`\n\n' +
        '2️⃣ Quote/send a `.js` document file:\n' +
        '   `.addplug mycommand.js` _(with .js file quoted)_'
    );

    const fileName = text.trim().endsWith('.js') ? text.trim().toLowerCase() : text.trim().toLowerCase() + '.js';
    const filePath = path.join(pluginsDir, fileName);

    // Case 1: code is in a quoted text message
    if (m.quoted && m.quoted.text) {
        try {
            fs.writeFileSync(filePath, m.quoted.text);
            return reply(`✅ Plugin *${fileName}* added successfully!\n\n_It will be loaded within 1 minute automatically._`);
        } catch (err) {
            console.error('[ADDPLUG]', err);
            return reply(`❌ Failed to write plugin: ${err.message}`);
        }
    }

    // Case 2: quoted a .js document
    if (m.quoted && m.quoted.mtype === 'documentMessage') {
        try {
            const buffer = await conn.downloadMediaMessage(m.quoted);
            fs.writeFileSync(filePath, buffer);
            return reply(`✅ Plugin *${fileName}* uploaded and saved!\n\n_It will be loaded within 1 minute automatically._`);
        } catch (err) {
            console.error('[ADDPLUG]', err);
            return reply(`❌ Failed to upload plugin: ${err.message}`);
        }
    }

    return reply(
        '⚠️ Please either:\n' +
        '• Quote a message containing the JS code, or\n' +
        '• Quote a `.js` document file attachment.'
    );
};

eagleplug.command = ['addplug', 'addplugin'];
eagleplug.tags = ['owner'];
eagleplug.help = ['addplug <filename.js>'];

module.exports = eagleplug;
