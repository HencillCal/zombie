let eagleplug = async (m, { conn, command, reply, isOwner, isAdmins, isBotAdmins, chatFrom }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isOwner) return reply(global.mess.owner);
    if (!isBotAdmins) return reply(global.mess.botAdmin);

    let chat = global.db.data.chats[chatFrom];

    if (command === 'antipromote') {
        chat.antipromote = !chat.antipromote;
        reply(`🛡️ *Anti-Promote* has been ${chat.antipromote ? '✅ Enabled' : '❌ Disabled'}.\n\n${chat.antipromote ? 'Any new admin promotions (not by owner/bot) will be automatically reversed.' : 'Promotions are now allowed normally.'}`);
    } else if (command === 'antidemote') {
        chat.antidemote = !chat.antidemote;
        reply(`🛡️ *Anti-Demote* has been ${chat.antidemote ? '✅ Enabled' : '❌ Disabled'}.\n\n${chat.antidemote ? 'Any admin demotions (not by owner/bot) will be automatically reversed.' : 'Demotions are now allowed normally.'}`);
    }
};

eagleplug.command = ['antipromote', 'antidemote'];
eagleplug.tags = ['group'];
eagleplug.help = ['antipromote', 'antidemote'];

module.exports = eagleplug;
