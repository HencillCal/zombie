let eagleplug = async (m, { conn, text, reply, isOwner, isAdmins, chatFrom, prefix }) => {
    if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Groups only.');
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || '❌ Admins only.');

    if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
    const chat = global.db.data.chats[chatFrom];
    if (!('antiviewonce' in chat)) chat.antiviewonce = false;

    if (!text) return reply(
        `👁️ *Anti View-Once*\n\n` +
        `Status: *${chat.antiviewonce ? '✅ ON' : '❌ OFF'}*\n\n` +
        `When ON, any view-once image or video sent in this group will be automatically revealed and re-sent by the bot.\n\n` +
        `Usage: ${prefix}antiviewonce on/off`
    );

    const arg = text.toLowerCase().trim();
    if (arg === 'on') {
        chat.antiviewonce = true;
        reply(`👁️ *Anti View-Once* — ✅ *ENABLED*\n\nAll view-once media sent in this group will be automatically revealed.`);
    } else if (arg === 'off') {
        chat.antiviewonce = false;
        reply(`👁️ *Anti View-Once* — ❌ *DISABLED*\n\nView-once messages will work normally.`);
    } else {
        reply(`Usage: ${prefix}antiviewonce on/off`);
    }
};

eagleplug.command = ['antiviewonce', 'antivo'];
eagleplug.tags = ['group'];
eagleplug.help = ['antiviewonce on/off'];

module.exports = eagleplug;
