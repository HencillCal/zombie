const fs = require('fs');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, isOwner, reply, text }) => {
    if (!isOwner) return reply(S('⛔ Access Denied', ['*Reason:* Owner only command.']));
    if (!text) return reply(S('📂 Get Plugin', ['*Usage:* .getplugin <filename>.js']));
    if (!text.endsWith('.js')) return reply(S('⚠️ Invalid File', ['*Reason:* File name must end with .js']));
    const filePath = './eagle/' + text.toLowerCase();
    if (!fs.existsSync(filePath)) return reply(S('⚠️ Not Found', [`*File:* ${text}`, `*Reason:* Plugin does not exist.`]));
    const content = fs.readFileSync(filePath).toString();
    return reply(`${content}`);
};

eagleplug.command = ['getp', 'gp', 'getplugins', 'getplugin'];
module.exports = eagleplug;
