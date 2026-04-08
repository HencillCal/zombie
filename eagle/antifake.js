let eagleplug = async (m, { conn, text, reply, isOwner, isAdmins, isBotAdmins, chatFrom, prefix }) => {
    if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Groups only.');
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || '❌ Admins only.');
    if (!isBotAdmins) return reply(global.mess?.botAdmin || '❌ Make me admin first.');

    if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
    const chat = global.db.data.chats[chatFrom];
    if (!('antifake' in chat)) chat.antifake = false;
    if (!('antifakeCode' in chat)) chat.antifakeCode = '';

    const displayCode = chat.antifakeCode || '(not set)';

    if (!text) return reply(
        `🌍 *Anti-Fake*\n\n` +
        `Status: *${chat.antifake ? '✅ ON' : '❌ OFF'}*\n` +
        `Allowed code: *${displayCode}*\n\n` +
        `When ON, members whose phone number doesn't start with the set country code will be removed on join.\n\n` +
        `*Commands:*\n` +
        `• ${prefix}antifake on/off\n` +
        `• ${prefix}antifake code <country_code> — e.g. code 234 for Nigeria, 254 for Kenya, 27 for South Africa`
    );

    const arg = text.toLowerCase().trim();

    if (arg === 'on') {
        if (!chat.antifakeCode) return reply(`❌ Set a country code first.\nExample: ${prefix}antifake code 234`);
        chat.antifake = true;
        reply(`🌍 *Anti-Fake* — ✅ *ENABLED*\n\nOnly numbers starting with *+${chat.antifakeCode}* can stay in the group.`);

    } else if (arg === 'off') {
        chat.antifake = false;
        reply(`🌍 *Anti-Fake* — ❌ *DISABLED*`);

    } else if (arg.startsWith('code ')) {
        const code = arg.split(' ')[1]?.replace(/\D/g, '');
        if (!code) return reply(`❌ Invalid code. Example: ${prefix}antifake code 234`);
        chat.antifakeCode = code;
        reply(`✅ Country code set to *+${code}*.\n\nUse ${prefix}antifake on to activate.`);

    } else {
        reply(`Usage: ${prefix}antifake on/off | code <country_code>`);
    }
};

eagleplug.command = ['antifake'];
eagleplug.tags = ['group'];
eagleplug.help = ['antifake on/off/code'];

module.exports = eagleplug;
