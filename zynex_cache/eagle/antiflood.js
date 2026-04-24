let eagleplug = async (m, { conn, command, text, reply, isOwner, isAdmins, chatFrom, prefix }) => {
    if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Groups only.');
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || '❌ Admins only.');

    if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
    const chat = global.db.data.chats[chatFrom];
    if (!('antiflood' in chat)) chat.antiflood = false;
    if (!('antifloodMax' in chat)) chat.antifloodMax = 5;
    if (!('antifloodTime' in chat)) chat.antifloodTime = 5;
    if (!('antifloodAction' in chat)) chat.antifloodAction = 'warn';

    if (!text) return reply(
        `🌊 *Anti-Flood*\n\n` +
        `Status: *${chat.antiflood ? '✅ ON' : '❌ OFF'}*\n` +
        `Limit: *${chat.antifloodMax} messages in ${chat.antifloodTime}s*\n` +
        `Action: *${chat.antifloodAction}*\n\n` +
        `*Commands:*\n` +
        `• ${prefix}antiflood on/off\n` +
        `• ${prefix}antiflood set <count> <seconds> — e.g. set 5 5\n` +
        `• ${prefix}antiflood action warn/kick`
    );

    const arg = text.toLowerCase().trim();

    if (arg === 'on') {
        chat.antiflood = true;
        reply(`🌊 *Anti-Flood* — ✅ *ENABLED*\n\nLimit: ${chat.antifloodMax} msgs in ${chat.antifloodTime}s\nAction: ${chat.antifloodAction}`);

    } else if (arg === 'off') {
        chat.antiflood = false;
        reply(`🌊 *Anti-Flood* — ❌ *DISABLED*`);

    } else if (arg.startsWith('set ')) {
        const parts = arg.split(' ').slice(1);
        const count = parseInt(parts[0]);
        const secs = parseInt(parts[1]);
        if (!count || !secs || count < 2 || secs < 1) return reply(`❌ Invalid. Example: ${prefix}antiflood set 5 5`);
        chat.antifloodMax = count;
        chat.antifloodTime = secs;
        reply(`✅ Flood limit set to *${count} messages in ${secs} seconds*.`);

    } else if (arg.startsWith('action ')) {
        const act = arg.split(' ')[1];
        if (!['warn', 'kick'].includes(act)) return reply(`❌ Valid actions: warn, kick`);
        chat.antifloodAction = act;
        reply(`✅ Flood action set to *${act}*.`);

    } else {
        reply(`Usage: ${prefix}antiflood on/off | set <count> <secs> | action warn/kick`);
    }
};

eagleplug.command = ['antiflood'];
eagleplug.tags = ['group'];
eagleplug.help = ['antiflood on/off/set/action'];

module.exports = eagleplug;
