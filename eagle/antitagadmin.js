let eagleplug = async (m, { conn, text, reply, isOwner, isAdmins, chatFrom, prefix }) => {
    if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Groups only.');
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || '❌ Admins only.');

    if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
    const chat = global.db.data.chats[chatFrom];

    if (!text) return reply(
        `🛡️ *Anti-Tag Admin*\n\n` +
        `Status: *${chat.antitagadmin ? '✅ ON' : '❌ OFF'}*\n\n` +
        `When ON, any message from a non-admin that tags/mentions an admin will be automatically deleted.\n\n` +
        `Usage: ${prefix}antitagadmin on/off`
    );

    const arg = text.toLowerCase().trim();
    if (arg === 'on') {
        chat.antitagadmin = true;
        reply(
            `🛡️ *Anti-Tag Admin* — ✅ *ENABLED*\n\n` +
            `Non-admins can no longer tag/mention admins in this group.\n` +
            `Violations will be automatically deleted.`
        );
    } else if (arg === 'off') {
        chat.antitagadmin = false;
        reply(`🛡️ *Anti-Tag Admin* — ❌ *DISABLED*\n\nMembers can now mention admins freely.`);
    } else {
        reply(`Usage: ${prefix}antitagadmin on/off`);
    }
};

eagleplug.command = ['antitagadmin', 'antiadmintag'];
eagleplug.tags = ['group'];
eagleplug.help = ['antitagadmin on/off'];

module.exports = eagleplug;
