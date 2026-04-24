let eagleplug = async (m, { conn, command, text, reply, isOwner, isAdmins, prefix, chatFrom }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
    let chat = global.db.data.chats[chatFrom];

    if (command === 'setwelcome') {
        if (!text) return reply(
            `👋 *Set Welcome Message*\n\nUsage: ${prefix}setwelcome <message>\n\nVariables:\n• @name — member's name\n• @group — group name\n\nCurrent: *${chat.welcomeMsg || 'Not set'}*\n\nTo disable: ${prefix}setwelcome off`
        );
        if (text.toLowerCase() === 'off') {
            chat.welcome = false;
            return reply('❌ *Welcome messages disabled.*');
        }
        chat.welcomeMsg = text;
        chat.welcome = true;
        reply(`✅ *Welcome message set!*\n\n_${text}_`);

    } else if (command === 'setevents') {
        if (!text) return reply(
            `📅 *Set Events*\n\nUsage: ${prefix}setevents on/off\n\nStatus: *${chat.events ? 'ON' : 'OFF'}*\n\nWhen ON, join/leave events will be announced in the group.`
        );
        if (text.toLowerCase() === 'on') {
            chat.events = true;
            reply('✅ *Group events (join/leave notifications) enabled!*');
        } else if (text.toLowerCase() === 'off') {
            chat.events = false;
            reply('❌ *Group events disabled.*');
        } else {
            reply(`Usage: ${prefix}setevents on/off`);
        }
    }
};

eagleplug.command = ['setwelcome', 'setevents'];
eagleplug.tags = ['group'];
eagleplug.help = ['setwelcome <message>', 'setevents on/off'];

module.exports = eagleplug;
