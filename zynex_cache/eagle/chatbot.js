let eagleplug = async (m, { conn, reply, text, isAdmins, isOwner, chatFrom }) => {
    if (!m.isGroup) {
      if (!isOwner) return reply('❌ This command can only be used by the Owner in private chats.');
    } else {
      if (!isAdmins && !isOwner) return reply('❌ This command is only for Admins/Owner.');
    }

    if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
    let chat = global.db.data.chats[chatFrom];

    if (!text) return reply(`Usage: .chatbot on/off\nCurrent Status: *${chat.chatbot ? 'ON' : 'OFF'}*`);

    if (text.toLowerCase() === 'on') {
        chat.chatbot = true;
        reply('✅ *Chatbot is now ENABLED.* I will now reply to mentions or replies.');
    } else if (text.toLowerCase() === 'off') {
        chat.chatbot = false;
        reply('❌ *Chatbot is now DISABLED.*');
    } else {
        reply('Usage: .chatbot on/off');
    }
};

eagleplug.command = ['chatbot'];
eagleplug.tags = ['main', 'owner'];
eagleplug.help = ['chatbot on/off'];

module.exports = eagleplug;
