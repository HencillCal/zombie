const _mutedUsers = new Map(); // groupJid:userJid → timeout ID

let eagleplug = async (m, { conn, reply, text, command, isAdmins, isOwner, isGroup, from, isBotAdmins, participants }) => {
    if (!isGroup) return reply(`❌ Group only.`);
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);
    if (!isBotAdmins) return reply(global.mess?.botAdmin || `❌ Bot must be admin.`);

    const chat = global.db?.data?.chats?.[from];
    if (!chat) return;
    if (!chat.mutedUsers) chat.mutedUsers = {};

    let target = m.mentionedJid?.[0] || m.quoted?.sender || null;
    if (!target && text) {
        const parts = text.trim().split(/\s+/);
        const num = parts[0].replace(/[^0-9]/g, '');
        if (num) target = num + '@s.whatsapp.net';
    }

    if (command === 'muteuser' || command === 'silenceuser') {
        if (!target || target === '@s.whatsapp.net') {
            return reply(
                `╭══〘 *🔇 MUTE USER* 〙═⊷\n` +
                `┃ Tag or reply to a user to mute them.\n` +
                `┃\n` +
                `┃ *.muteuser @user 30m* — mute for 30 mins\n` +
                `┃ *.muteuser @user 1h* — mute for 1 hour\n` +
                `┃ *.unmuteuser @user* — unmute\n` +
                `┃ *.mutelist* — see all muted members\n` +
                `╰══════════════════⊷`
            );
        }

        const targetAdminCheck = participants?.some(p => {
            const pj = p.id.split(':')[0];
            const tj = target.split(':')[0];
            return pj === tj && (p.admin === 'admin' || p.admin === 'superadmin');
        });
        if (targetAdminCheck && !isOwner) return reply(`❌ Cannot mute a group admin.`);

        // Parse duration from text
        const durationMatch = (text || '').match(/(\d+)(s|m|h)$/i);
        let ms = 10 * 60 * 1000; // default 10 min
        let durationText = '10 minutes';
        if (durationMatch) {
            const amt = parseInt(durationMatch[1]);
            const unit = durationMatch[2].toLowerCase();
            ms = unit === 's' ? amt * 1000 : unit === 'm' ? amt * 60000 : amt * 3600000;
            durationText = `${amt}${unit === 's' ? ' seconds' : unit === 'm' ? ' minutes' : ' hours'}`;
            if (ms > 24 * 3600000) return reply(`❌ Max mute duration is 24 hours.`);
        }

        const muteKey = `${from}:${target}`;
        // Cancel existing mute timer if any
        if (_mutedUsers.has(muteKey)) clearTimeout(_mutedUsers.get(muteKey));

        // Remove from group (mute = kick + re-add after delay)
        await conn.groupParticipantsUpdate(from, [target], 'remove').catch(() => {});
        chat.mutedUsers[target] = Date.now() + ms;
        await conn.sendMessage(from, {
            text: `🔇 @${target.split('@')[0].split(':')[0]} has been *muted* for ${durationText}. They will be re-added automatically.`,
            contextInfo: { mentionedJid: [target] }
        }, { quoted: m });

        const tid = setTimeout(async () => {
            _mutedUsers.delete(muteKey);
            if (chat.mutedUsers) delete chat.mutedUsers[target];
            await conn.groupParticipantsUpdate(from, [target], 'add').catch(() => {});
            conn.sendMessage(from, {
                text: `🔊 @${target.split('@')[0].split(':')[0]}'s mute has expired. Welcome back.`,
                contextInfo: { mentionedJid: [target] }
            }).catch(() => {});
        }, ms);
        _mutedUsers.set(muteKey, tid);
        return;
    }

    if (command === 'unmuteuser') {
        if (!target || target === '@s.whatsapp.net') return reply(`❌ Tag or reply to a user.`);
        const muteKey = `${from}:${target}`;
        const tid = _mutedUsers.get(muteKey);
        if (!tid && !chat.mutedUsers?.[target]) return reply(`⚠️ @${target.split('@')[0]} is not muted.`, false, { contextInfo: { mentionedJid: [target] } });

        clearTimeout(tid);
        _mutedUsers.delete(muteKey);
        if (chat.mutedUsers) delete chat.mutedUsers[target];

        await conn.groupParticipantsUpdate(from, [target], 'add').catch(() => {});
        return await conn.sendMessage(from, {
            text: `🔊 @${target.split('@')[0]} has been *unmuted* and re-added.`,
            contextInfo: { mentionedJid: [target] }
        }, { quoted: m });
    }

    if (command === 'mutelist') {
        const muted = chat.mutedUsers || {};
        const entries = Object.entries(muted).filter(([, exp]) => exp > Date.now());
        if (!entries.length) return reply(`✅ No members are currently muted.`);

        const list = entries.map(([jid, exp], i) => {
            const remaining = Math.ceil((exp - Date.now()) / 60000);
            return `┃ ${i + 1}. @${jid.split('@')[0]} — ${remaining}m left`;
        }).join('\n');

        return await conn.sendMessage(from, {
            text:
                `╭══〘 *🔇 MUTED USERS* 〙═⊷\n` +
                `┃❍ *Total muted:* ${entries.length}\n` +
                `┃\n` + list + `\n` +
                `╰══════════════════⊷`,
            contextInfo: { mentionedJid: entries.map(([jid]) => jid) }
        }, { quoted: m });
    }
};

eagleplug.command = ['muteuser', 'silenceuser', 'unmuteuser', 'mutelist'];
eagleplug.tags = ['group'];
eagleplug.help = ['muteuser @user [duration]', 'unmuteuser @user', 'mutelist'];
module.exports = eagleplug;
