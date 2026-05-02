const axios = require('axios');

let eagleplug = async (m, { isOwner, text, conn, reply, isBotAdmins, isAdmins, prefix, command, groupAdmins, args, from }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isOwner && !isAdmins) return reply(global.mess.admin);

    if (!m.quoted && !m.mentionedJid[0] && isNaN(parseInt(args[0]))) {
        return reply(`*Example:* ${prefix + command} @user`);
    }

    let users = m.mentionedJid[0]
        ? m.mentionedJid[0]
        : m.quoted
            ? m.quoted.sender
            : text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';

    // Cannot kick the bot's owner
    if (global.owner.map(n => n.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(users)) {
        return reply(`❌ Cannot kick the bot owner.`);
    }

    // Nokick protection — check if this user is protected
    const chat = global.db?.data?.chats?.[from];
    if (chat?.nokick?.includes(users)) {
        return reply(`🛡️ @${users.split('@')[0].split(':')[0]} is *protected* and cannot be kicked.\nUse *.removenokick @user* to remove their protection.`, false, { contextInfo: { mentionedJid: [users] } });
    }

    try {
        await conn.groupParticipantsUpdate(m.chat, [users], 'remove');
        reply(global.mess.success);
    } catch (err) {
        console.error(err);
        const isPermErr = err?.message?.includes('not-authorized') || err?.message?.includes('forbidden') || err?.message?.includes('403');
        reply(isPermErr ? global.mess.botAdmin : global.mess.error);
    }
};

eagleplug.help = ['kick @user'];
eagleplug.tags = ['group'];
eagleplug.command = ['remove', 'kick'];

module.exports = eagleplug;
