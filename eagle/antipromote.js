let eagleplug = async (m, { conn, command, text, reply, isOwner, isAdmins, isBotAdmins, chatFrom, prefix }) => {
    if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Groups only.');
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || '❌ Admins only.');
    if (!isBotAdmins) return reply(global.mess?.botAdmin || '❌ Make me admin first.');

    if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
    const chat = global.db.data.chats[chatFrom];

    const isAntiPromote = command === 'antipromote';
    const key = isAntiPromote ? 'antipromote' : 'antidemote';
    const label = isAntiPromote ? '🛡️ Anti-Promote' : '🛡️ Anti-Demote';
    const desc = isAntiPromote
        ? 'Any unauthorized promotions will be automatically reversed.'
        : 'Any unauthorized demotions will be automatically reversed.';

    if (!text) return reply(
        `${label}\n\n` +
        `Status: *${chat[key] ? '✅ ON' : '❌ OFF'}*\n\n` +
        `Usage: ${prefix}${command} on/off`
    );

    const arg = text.toLowerCase().trim();
    if (arg === 'on') {
        chat[key] = true;
        reply(
            `${label} — ✅ *ENABLED*\n\n` +
            `${desc}\n\n` +
            `> Only the bot or group owner's actions are excluded.`
        );
    } else if (arg === 'off') {
        chat[key] = false;
        reply(`${label} — ❌ *DISABLED*\n\nGroup promote/demote actions are now unrestricted.`);
    } else {
        reply(`Usage: ${prefix}${command} on/off`);
    }
};

eagleplug.command = ['antipromote', 'antidemote'];
eagleplug.tags = ['group'];
eagleplug.help = ['antipromote on/off', 'antidemote on/off'];

module.exports = eagleplug;
