let eagleplug = async (m, { conn, isOwner, isAdmins, reply, text, prefix, command, chatFrom }) => {
    if (!isOwner && !isAdmins) return reply(global.mess.admin);

    if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
    const chat = global.db.data.chats[chatFrom];
    const current = chat.autoreact || false;

    if (!text || !['on', 'off'].includes(text.trim().toLowerCase())) {
        return reply(
            `╭══〘 *AUTO REACT* 〙═⊷\n` +
            `┃❍ *Status:* ${current ? '✅ ON' : '❌ OFF'}\n` +
            `┃❍ *Chat:* ${m.isGroup ? 'Group' : 'Private'}\n` +
            `╰══════════════════⊷\n\n` +
            `Usage:\n• *${prefix}autoreact on* — enable\n• *${prefix}autoreact off* — disable`
        );
    }

    const enable = text.trim().toLowerCase() === 'on';
    chat.autoreact = enable;
    await global.db.write();

    return reply(
        `╭══〘 *AUTO REACT* 〙═⊷\n` +
        `┃❍ *Status:* ${enable ? '✅ Enabled' : '❌ Disabled'}\n` +
        `┃❍ Bot will ${enable ? 'now react to every message' : 'no longer react to messages'} in this chat.\n` +
        `┃❍ *Saved & persists* through restarts.\n` +
        `╰══════════════════⊷`
    );
};

eagleplug.command = ['autoreact'];
eagleplug.tags = ['group'];
eagleplug.help = ['autoreact on/off'];

module.exports = eagleplug;
