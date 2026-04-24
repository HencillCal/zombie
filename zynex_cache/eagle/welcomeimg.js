let eagleplug = async (m, { conn, reply, text, prefix, command, isOwner, isAdmins }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isOwner && !isAdmins) return reply(global.mess.admin);

    if (!text) return reply(`*Usage:* ${prefix + command} on/off`);

    if (!global.db) global.db = { data: {} };
    if (!global.db.data.welcomeimg) global.db.data.welcomeimg = {};

    let chat = m.chat;

    if (text.toLowerCase() === 'on') {
        global.db.data.welcomeimg[chat] = true;
        reply('✅ Welcome image/message has been *enabled* for this group.');
    } else if (text.toLowerCase() === 'off') {
        global.db.data.welcomeimg[chat] = false;
        reply('✅ Welcome image/message has been *disabled* for this group.');
    } else {
        reply(`❌ Invalid option. Use *${prefix + command} on* or *${prefix + command} off*`);
    }
};

eagleplug.help = ['welcomeimg'];
eagleplug.tags = ['group'];
eagleplug.command = ['welcomeimg', 'welcomecard'];

module.exports = eagleplug;
