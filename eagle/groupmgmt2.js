const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, sendBtn, command, args, q, prefix, isOwner, isGroupOwner, isBotAdmins, sender, from, groupMetadata, participants, db }) => {

    // ── creategroup / newgroup / gcreate ─────────────────────────────
    if (['creategroup', 'newgroup', 'gcreate'].includes(command)) {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        if (!q) return reply(S('👥 Create Group', [`*Usage:* ${prefix}${command} <group name>`]));
        try {
            const created = await conn.groupCreate(q, [sender]);
            return reply(S('✅ Group Created', [
                `*Name:* ${q}`,
                `*ID:* ${created.id.split('@')[0]}`,
                `*Link:* Will be available after creation`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── tag / mentionall / totag / pingtag ────────────────────────────
    if (['tag', 'mentionall', 'totag', 'pingtag'].includes(command)) {
        if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Group only.');
        if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
        const members = participants || groupMetadata?.participants || [];
        const mentions = members.map(p => p.id || p.jid);
        const text = q || setting?.tagMessage || `${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'} — Tagging Everyone`;
        const body = `╭══〘 *📢 TAG ALL* 〙═⊷\n┃❍ ${text}\n┃❍ *Members:* ${mentions.length}\n╰══════════════════\n${mentions.map(j => `@${j.split('@')[0]}`).join(' ')}`;
        return conn.sendMessage(from, { text: body, mentions }, { quoted: m });
    }

    // ── tagadmins / tagadmin / mentionadmins ─────────────────────────
    if (['tagadmins', 'tagadmin', 'mentionadmins'].includes(command)) {
        if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Group only.');
        if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
        const admins = (groupMetadata?.participants || []).filter(p => p.admin).map(p => p.id || p.jid);
        if (!admins.length) return reply(S('⚠️ No Admins', ['*Reason:* No admins found in this group.']));
        const text = q || 'Attention Admins!';
        const body = `╭══〘 *👑 TAG ADMINS* 〙═⊷\n┃❍ ${text}\n┃❍ *Admins:* ${admins.length}\n╰══════════════════\n${admins.map(j => `@${j.split('@')[0]}`).join(' ')}`;
        return conn.sendMessage(from, { text: body, mentions: admins }, { quoted: m });
    }

    // ── htag / silent / hidetag ───────────────────────────────────────
    if (['htag', 'silent'].includes(command)) {
        if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Group only.');
        if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
        const members = (groupMetadata?.participants || []).map(p => p.id || p.jid);
        const text = q || ' ';
        return conn.sendMessage(from, { text, mentions: members }, { quoted: m });
    }

    // ── setname / setgcname / setsubject ─────────────────────────────
    if (['setname', 'setgcname', 'setsubject'].includes(command)) {
        if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Group only.');
        if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
        if (!isBotAdmins) return reply(global.mess?.botAdmin || '🤖 Make me admin first.');
        if (!q) return reply(S('✏️ Set Group Name', [`*Usage:* ${prefix}${command} <new name>`]));
        try {
            await conn.groupUpdateSubject(from, q);
            return reply(S('✅ Group Name Updated', [`*New Name:* ${q}`]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── setppgc / setppgroup / setgcprofile ──────────────────────────
    if (['setppgc', 'setppgroup', 'setgcprofile'].includes(command)) {
        if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Group only.');
        if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
        if (!isBotAdmins) return reply(global.mess?.botAdmin || '🤖 Make me admin first.');
        const quoted = m.quoted || m;
        const mime = (quoted.msg || quoted).mimetype || '';
        if (!/image/.test(mime)) return reply(S('🖼️ Set Group Picture', [`*Usage:* Reply to an image with ${prefix}${command}`]));
        try {
            const media = await quoted.download();
            await conn.updateProfilePicture(from, media);
            return reply(S('✅ Group Picture Updated', ['*Status:* Group profile picture has been changed']));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── gcicon / seticon / removeicon ─────────────────────────────────
    if (['gcicon', 'seticon', 'removeicon'].includes(command)) {
        if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Group only.');
        if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
        if (!isBotAdmins) return reply(global.mess?.botAdmin || '🤖 Make me admin first.');
        if (command === 'removeicon') {
            try {
                await conn.removeProfilePicture(from);
                return reply(S('✅ Icon Removed', ['*Status:* Group icon has been removed']));
            } catch (e) {
                return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
            }
        }
        const quoted = m.quoted || m;
        const mime = (quoted.msg || quoted).mimetype || '';
        if (!/image/.test(mime)) return reply(S('🖼️ Set Group Icon', [`*Usage:* Reply to an image with ${prefix}${command}`]));
        try {
            const media = await quoted.download();
            await conn.updateProfilePicture(from, media);
            return reply(S('✅ Group Icon Updated', ['*Status:* Group icon has been changed']));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── gcbio / groupdesc ─────────────────────────────────────────────
    if (['gcbio', 'groupdesc'].includes(command)) {
        if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Group only.');
        if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
        if (!isBotAdmins) return reply(global.mess?.botAdmin || '🤖 Make me admin first.');
        if (!q) return reply(S('📝 Group Bio', [`*Current:* ${groupMetadata?.desc || 'No description'}`, `*Usage:* ${prefix}${command} <new description>`]));
        try {
            await conn.groupUpdateDescription(from, q);
            return reply(S('✅ Group Bio Updated', [`*New Bio:* ${q}`]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── link / getlink / invitelink ───────────────────────────────────
    if (['link', 'getlink', 'invitelink'].includes(command)) {
        if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Group only.');
        if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
        try {
            const code = await conn.groupInviteCode(from);
            return reply(S('🔗 Group Link', [
                `*Link:* https://chat.whatsapp.com/${code}`,
                `*Code:* ${code}`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── resetlink ─────────────────────────────────────────────────────
    if (command === 'resetlink') {
        if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Group only.');
        if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
        if (!isBotAdmins) return reply(global.mess?.botAdmin || '🤖 Make me admin first.');
        try {
            await conn.groupRevokeInvite(from);
            const code = await conn.groupInviteCode(from);
            return reply(S('✅ Link Reset', [
                `*New Link:* https://chat.whatsapp.com/${code}`,
                `*Status:* Old link is now invalid`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── chatbot ────────────────────────────────────────────────────────
    if (command === 'chatbot') {
        if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ Group only.');
        if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
        if (!args[0]) return reply(S('🤖 Chatbot', [`*Usage:* ${prefix}chatbot on/off`, `*Status:* ${db.data.chats?.[from]?.chatbot ? 'ON' : 'OFF'}`]));
        if (args[0] !== 'on' && args[0] !== 'off') return reply('Use on or off');
        if (!db.data.chats) db.data.chats = {};
        if (!db.data.chats[from]) db.data.chats[from] = {};
        db.data.chats[from].chatbot = args[0] === 'on';
        return reply(S('✅ Chatbot', [`*Status:* ${args[0].toUpperCase()}`, '*Info:* Bot will auto-reply all messages in this group when ON']));
    }
};

eagleplug.help = ['groupmgmt2'];
eagleplug.tags = ['group'];
eagleplug.command = ['creategroup', 'newgroup', 'gcreate', 'tag', 'mentionall', 'totag', 'pingtag', 'tagadmins', 'tagadmin', 'mentionadmins', 'htag', 'silent', 'setname', 'setgcname', 'setsubject', 'setppgc', 'setppgroup', 'setgcprofile', 'gcicon', 'seticon', 'removeicon', 'gcbio', 'groupdesc', 'link', 'getlink', 'invitelink', 'resetlink', 'chatbot'];
module.exports = eagleplug;
