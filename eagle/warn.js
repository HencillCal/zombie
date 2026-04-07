const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, text, isOwner, isGroupOwner, setting, db }) => {
    if (!m.isGroup) return reply(global.mess?.group || '❌ Group only.');
    if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');

    const users = m.mentionedJid?.[0] ||
        (m.quoted ? m.quoted.sender : null) ||
        (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);

    if (!users) return reply(S('⚠️ Warn', [`*Usage:* .${command} @user or reply to a message`]));

    if (!db.data.chats[m.chat].warn) db.data.chats[m.chat].warn = {};

    if (command === 'unwarn' || command === 'unwarning') {
        const current = db.data.chats[m.chat].warn[users] || 0;
        if (current === 0) return reply(S('ℹ️ Warn', ['*Status:* User has no active warnings.']));
        db.data.chats[m.chat].warn[users] = current - 1;
        if (db.data.chats[m.chat].warn[users] === 0) delete db.data.chats[m.chat].warn[users];
        return conn.sendMessage(m.chat, {
            text: `✅ Removed warning from @${users.split('@')[0]}\nWarnings remaining: ${db.data.chats[m.chat].warn[users] || 0}/${setting?.warnCount || 3}`,
            mentions: [users],
        }, { quoted: m });
    }

    db.data.chats[m.chat].warn[users] = (db.data.chats[m.chat].warn[users] || 0) + 1;
    const total = db.data.chats[m.chat].warn[users];
    const maxWarn = setting?.warnCount || 3;

    await conn.sendMessage(m.chat, {
        text: `⚠️ *Warning* issued to @${users.split('@')[0]}\nTotal Warnings: ${total}/${maxWarn}`,
        mentions: [users],
    }, { quoted: m });

    if (total >= maxWarn) {
        await conn.sendMessage(m.chat, {
            text: `🚫 @${users.split('@')[0]} has reached ${total}/${maxWarn} warnings and has been removed.`,
            mentions: [users],
        });
        await conn.groupParticipantsUpdate(m.chat, [users], 'remove');
        delete db.data.chats[m.chat].warn[users];
    }
};

eagleplug.help = ['warn'];
eagleplug.tags = ['group'];
eagleplug.command = ['warn', 'warning', 'unwarn', 'unwarning'];
module.exports = eagleplug;
