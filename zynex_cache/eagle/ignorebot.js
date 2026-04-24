let eagleplug = async (m, { conn, command, args, reply, isOwner, db, botNumber, prefix, sender }) => {
    if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');

    if (!db.data.settings[botNumber].ignoredBots) db.data.settings[botNumber].ignoredBots = [];
    const list = db.data.settings[botNumber].ignoredBots;

    if (command === 'ignorebot') {
        const num = (args[0] || '').replace(/[^0-9]/g, '');
        if (!num) return reply(
            `*🚫 Ignore Bot / Number*\n\n` +
            `Prevents a number from triggering commands on this bot.\n\n` +
            `*Usage:*\n` +
            `• ${prefix}ignorebot 254712345678 — add to ignore list\n` +
            `• ${prefix}unignorebot 254712345678 — remove from list\n` +
            `• ${prefix}ignorelist — view ignored numbers`
        );
        if (list.includes(num)) return reply(`⚠️ *${num}* is already in the ignore list.`);
        list.push(num);
        return reply(`✅ *${num}* added to ignore list.\n\nThis number can no longer trigger commands on this bot.`);
    }

    if (command === 'unignorebot') {
        const num = (args[0] || '').replace(/[^0-9]/g, '');
        if (!num) return reply(`*Usage:* ${prefix}unignorebot 254712345678`);
        const idx = list.indexOf(num);
        if (idx === -1) return reply(`⚠️ *${num}* is not in the ignore list.`);
        list.splice(idx, 1);
        return reply(`✅ *${num}* removed from ignore list.`);
    }

    if (command === 'ignorelist') {
        if (!list.length) return reply(`📭 No numbers in the ignore list.\n\nUse *${prefix}ignorebot <number>* to add one.`);
        const lines = list.map((n, i) => `${i + 1}. +${n}`).join('\n');
        return reply(`*🚫 Ignored Bots/Numbers*\n\n${lines}\n\n_Use ${prefix}unignorebot <number> to remove_`);
    }
};

eagleplug.command = ['ignorebot', 'unignorebot', 'ignorelist'];
eagleplug.tags = ['owner'];
eagleplug.help = ['ignorebot <number>', 'unignorebot <number>', 'ignorelist'];

module.exports = eagleplug;
