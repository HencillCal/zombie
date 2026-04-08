let eagleplug = async (m, { reply, command, isOwner, isAdmins, chatFrom, prefix, conn }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    const chat = global.db.data.chats[chatFrom] || {};

    function onoff(val) { return val ? '✅ ON' : '❌ OFF'; }
    function val(v, def = 'Not set') { return v || def; }

    if (command === 'gsettings' || command === 'groupdash' || command === 'groupsettings') {
        let meta = {};
        try { meta = await conn.groupMetadata(chatFrom); } catch (_) {}
        const locked = meta.announce ? '🔒 Admins only' : '🔓 All members';
        const editInfo = meta.restrict ? '🔒 Admins only' : '🔓 All members';
        const autoreplies = Object.keys(chat.autoreplies || {}).length;

        return reply(
            `⚙️ *Group Settings Dashboard*\n` +
            `━━━━━━━━━━━━━━━━━━━━━━\n` +
            `📛 *Group:* ${meta.subject || chatFrom}\n` +
            `👥 *Members:* ${(meta.participants || []).length}\n\n` +

            `🔐 *Permissions*\n` +
            `• Send Messages: ${locked}\n` +
            `• Edit Info: ${editInfo}\n\n` +

            `🛡️ *Protection*\n` +
            `• Anti-Link: ${onoff(chat.antilink)}\n` +
            `• Anti-Link GC: ${onoff(chat.antilinkgc)}\n` +
            `• Anti-Bad Word: ${onoff(chat.antibadword)} (${(chat.badwords || []).length} words)\n` +
            `• Anti-Flood: ${onoff(chat.antiflood)} (${chat.antifloodMax || 5} msgs/${chat.antifloodTime || 5}s)\n` +
            `• Anti-Tag: ${onoff(chat.antitag)}\n` +
            `• Anti-Tag Admin: ${onoff(chat.antitagadmin)}\n` +
            `• Anti-Fake: ${onoff(chat.antifake)}\n` +
            `• Anti-View Once: ${onoff(chat.antiviewonce)}\n` +
            `• Anti-Promote: ${onoff(chat.antipromote)}\n` +
            `• Anti-Demote: ${onoff(chat.antidemote)}\n\n` +

            `👋 *Events*\n` +
            `• Welcome: ${onoff(chat.welcome)}\n` +
            `• Goodbye: ${onoff(chat.goodbye)}\n\n` +

            `🤖 *Auto-Features*\n` +
            `• Auto-Replies: ${autoreplies} rule(s) — use ${prefix}listreplies\n` +
            `• Chatbot: ${onoff(chat.chatbot)}\n\n` +

            `━━━━━━━━━━━━━━━━━━━━━━\n` +
            `> Use ${prefix}gsettings set <feature> on/off to toggle`
        );
    }

    if (command === 'gset' || (command === 'gsettings' && false)) {
        // intentionally handled above
    }
};

eagleplug.command = ['gsettings', 'groupdash', 'groupsettings'];
eagleplug.tags = ['group'];
eagleplug.help = ['gsettings — full group settings dashboard'];

module.exports = eagleplug;
