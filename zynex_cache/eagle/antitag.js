let eagleplug = async (m, { conn, reply, text, isAdmins, isOwner, chatFrom }) => {
    if (!m.isGroup) return reply('❌ This command can only be used in groups.');
    if (!isAdmins && !isOwner) return reply('❌ This command is only for Admins.');

    if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
    let chat = global.db.data.chats[chatFrom];

    if (!text) return reply(`Usage: .antitag on/off\nCurrent Status: *${chat.antitag ? 'ON' : 'OFF'}*`);

    if (text.toLowerCase() === 'on') {
        chat.antitag = true;
        reply('✅ *Antitag is now ENABLED.* Messages with tags from non-admins will be deleted.');
    } else if (text.toLowerCase() === 'off') {
        chat.antitag = false;
        reply('❌ *Antitag is now DISABLED.*');
    } else {
        reply('Usage: .antitag on/off');
    }
};

eagleplug.command = ['antitag'];
eagleplug.tags = ['group'];
eagleplug.help = ['antitag on/off'];

module.exports = eagleplug;
