let eagleplug = async (m, { isOwner, text, reply, prefix, command, botNumber }) => {
    if (!isOwner) return reply(global.mess.owner);
    if (!text) return reply(
        `*Set Prefix*\n\n` +
        `Current: [ *${prefix || 'none'}* ]\n\n` +
        `Usage:\n` +
        `• *${prefix}${command} .* — set to dot\n` +
        `• *${prefix}${command} !,#* — set multiple\n` +
        `• *${prefix}${command} noprefix* — remove prefix\n` +
        `• *${prefix}${command} reset* — reset to global default`
    );

    if (!global.db?.data?.settings?.[botNumber]) global.db.data.settings[botNumber] = {};

    if (text.toLowerCase() === 'noprefix') {
        global.db.data.settings[botNumber].prefix = [''];
        await global.db.write();
        return reply(`✅ Prefix removed. Commands can now be used without any symbol.`);
    }

    if (text.toLowerCase() === 'reset') {
        delete global.db.data.settings[botNumber].prefix;
        await global.db.write();
        const defaultPfx = global.xprefix instanceof Array ? global.xprefix.join(', ') : global.xprefix;
        return reply(`✅ Prefix reset to global default: [ *${defaultPfx}* ]`);
    }

    const newPrefixes = text.split(',').map(v => v.trim()).filter(v => v.length > 0);
    global.db.data.settings[botNumber].prefix = newPrefixes;
    await global.db.write();

    reply(`✅ Prefix changed to: [ *${newPrefixes.join(', ')}* ]\n\n_This only affects this bot session._`);
};

eagleplug.command = ['setprefix', 'changeprefix'];
eagleplug.tags = ['owner'];
eagleplug.help = ['setprefix <prefix>'];
eagleplug.description = 'Set a custom prefix for this bot session';
eagleplug.emoji = '🔧';
eagleplug.category = 'owner';

module.exports = eagleplug;
