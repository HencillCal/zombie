const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, q, args, isOwner, isGroupOwner, from, groupMetadata, participants, db }) => {
    const isGroup = m.isGroup;
    const adminOnly = () => reply(global.mess?.admin || '❌ Admin only.');
    const ownerOnly = () => reply(global.mess?.owner || '❌ Owner only.');
    const groupOnly = () => reply(global.mess?.group || '❌ Group only.');

    if (command === 'close' || command === 'lockgroup') {
        if (!isGroup) return groupOnly();
        if (!isGroupOwner) return adminOnly();
        await conn.groupSettingUpdate(m.chat, 'announcement');
        return reply(S('🔒 Group Locked', ['*Status:* Only admins can send messages now.']));
    }
    if (command === 'open' || command === 'unlockgroup') {
        if (!isGroup) return groupOnly();
        if (!isGroupOwner) return adminOnly();
        await conn.groupSettingUpdate(m.chat, 'not_announcement');
        return reply(S('🔓 Group Unlocked', ['*Status:* All members can send messages now.']));
    }
    if (command === 'tagall') {
        if (!isGroup) return groupOnly();
        if (!isGroupOwner) return adminOnly();
        const teks = `*👥 Tag All*\n\n@${m.chat}\n\nMessage: ${q || 'no message'}`;
        return conn.sendMessage(m.chat, {
            text: teks,
            contextInfo: {
                mentionedJid: participants.map(a => a.id),
                groupMentions: [{ groupJid: m.chat, groupSubject: 'everyone' }],
            },
        }, { quoted: m });
    }
    if (command === 'invite' || command === 'linkgc') {
        if (!isGroup) return groupOnly();
        if (!isGroupOwner) return adminOnly();
        const code = await conn.groupInviteCode(m.chat);
        return conn.sendText(m.chat, `https://chat.whatsapp.com/${code}\n\nGroup link for ${groupMetadata.subject}`, m, { detectLink: true });
    }
    if (command === 'h' || command === 'hidetag') {
        if (!isGroup) return groupOnly();
        if (!isGroupOwner) return adminOnly();
        if (m.quoted) {
            return conn.sendMessage(m.chat, { forward: m.quoted.fakeObj, mentions: participants.map(a => a.id) });
        }
        return conn.sendMessage(m.chat, { text: q || '', mentions: participants.map(a => a.id) }, { quoted: m });
    }
    if (command === 'welcome') {
        if (!isGroup) return groupOnly();
        if (!isGroupOwner) return adminOnly();
        if (!args[0]) return reply(S('👋 Welcome', ['*Usage:* .welcome on/off']));
        if (args[0] === 'on') {
            if (db.data.chats[m.chat].welcome) return reply('Already activated previously');
            db.data.chats[m.chat].welcome = true;
            return reply(S('✅ Welcome', ['*Status:* Welcome messages enabled!']));
        } else if (args[0] === 'off') {
            db.data.chats[m.chat].welcome = false;
            return reply(S('✅ Welcome', ['*Status:* Welcome messages disabled!']));
        }
    }
    if (command === 'goodbye') {
        if (!isGroup) return groupOnly();
        if (!isGroupOwner) return adminOnly();
        if (!args[0]) return reply(S('👋 Goodbye', ['*Usage:* .goodbye on/off']));
        if (args[0] === 'on') {
            if (db.data.chats[m.chat].goodbye) return reply('Already activated previously');
            db.data.chats[m.chat].goodbye = true;
            return reply(S('✅ Goodbye', ['*Status:* Goodbye messages enabled!']));
        } else if (args[0] === 'off') {
            db.data.chats[m.chat].goodbye = false;
            return reply(S('✅ Goodbye', ['*Status:* Goodbye messages disabled!']));
        }
    }
    if (command === 'setdesc' || command === 'desc') {
        if (!isGroup) return groupOnly();
        if (!isGroupOwner) return adminOnly();
        if (!q) return reply(S('📝 Set Description', ['*Usage:* .setdesc <text>']));
        await conn.groupUpdateDescription(m.chat, q);
        return reply(S('✅ Description', ['*Status:* Group description updated!']));
    }
    if (command === 'setprefix') {
        if (!isOwner) return ownerOnly();
        if (!q) return reply(S('⚙️ Set Prefix', ['*Usage:* .setprefix <symbol>']));
        global.xprefix = q;
        return reply(S('✅ Prefix Changed', [`*New Prefix:* ${q}`]));
    }
};

eagleplug.help = ['groupctrl'];
eagleplug.tags = ['group'];
eagleplug.command = ['close', 'lockgroup', 'open', 'unlockgroup', 'tagall', 'invite', 'linkgc', 'h', 'hidetag', 'welcome', 'goodbye', 'setdesc', 'desc', 'setprefix'];
module.exports = eagleplug;
