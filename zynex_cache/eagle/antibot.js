let eagleplug = async (m, { conn, text, reply, isOwner, isAdmins, chatFrom }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
    let chat = global.db.data.chats[chatFrom];

    if (!text) return reply(`🤖 *Anti-Bot*\n\nStatus: *${chat.antibot ? 'ON' : 'OFF'}*\n\nUsage: .antibot on/off\n\nWhen ON, other bots joining the group will be automatically removed.`);

    if (text.toLowerCase() === 'on') {
        chat.antibot = true;
        reply('✅ *Anti-Bot is now ON.* Other bots joining the group will be removed automatically.');
    } else if (text.toLowerCase() === 'off') {
        chat.antibot = false;
        reply('❌ *Anti-Bot is now OFF.*');
    } else {
        reply('Usage: .antibot on/off');
    }
};

eagleplug.command = ['antibot'];
eagleplug.tags = ['group'];
eagleplug.help = ['antibot on/off'];

module.exports = eagleplug;
