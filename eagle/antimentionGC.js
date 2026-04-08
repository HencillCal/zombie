let eagleplug = async (m, { conn, text, reply, isOwner, isAdmins, chatFrom }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
    let chat = global.db.data.chats[chatFrom];

    if (!text) return reply(`Usage: .antimentionGC on/off\nStatus: *${chat.antimentionGC ? 'ON' : 'OFF'}*`);

    if (text.toLowerCase() === 'on') {
        chat.antimentionGC = true;
        reply('✅ *Anti Mass Mention* is now *ON*. Messages with mass @mentions from non-admins will be deleted.');
    } else if (text.toLowerCase() === 'off') {
        chat.antimentionGC = false;
        reply('❌ *Anti Mass Mention* is now *OFF*.');
    } else {
        reply('Usage: .antimentionGC on/off');
    }
};

eagleplug.command = ['antimentionGC', 'antimentiongroup', 'antimention'];
eagleplug.tags = ['group'];
eagleplug.help = ['antimentionGC on/off'];

module.exports = eagleplug;
