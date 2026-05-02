let eagleplug = async (m, { conn, reply, text, command, isAdmins, isOwner, isGroup, from, participants }) => {
    if (!isGroup) return reply(`❌ Group only.`);

    const chat = global.db?.data?.chats?.[from];
    if (!chat) return;

    if (command === 'warnlimit') {
        if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);
        if (!text) {
            const limit = chat.warnLimit || 3;
            return reply(
                `╭══〘 *⚠️ WARN LIMIT* 〙═⊷\n` +
                `┃❍ *Current Limit:* ${limit} warnings → kick\n` +
                `┃\n` +
                `┃ *.warnlimit 5* — set limit to 5\n` +
                `╰══════════════════⊷`
            );
        }
        const n = parseInt(text);
        if (isNaN(n) || n < 1 || n > 20) return reply(`❌ Limit must be between 1 and 20.`);
        chat.warnLimit = n;
        return reply(`✅ Warn limit set to *${n}*. Members reaching ${n} warnings will be kicked.`);
    }

    if (command === 'warnlist' || command === 'warnings') {
        if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);
        const warns = chat.warn || {};
        const entries = Object.entries(warns).filter(([, v]) => v > 0);
        if (!entries.length) return reply(`✅ No members have active warnings in this group.`);

        const limit = chat.warnLimit || 3;
        let list = entries
            .sort((a, b) => b[1] - a[1])
            .map(([jid, count], i) => `┃ ${i + 1}. @${jid.split('@')[0].split(':')[0]} — ⚠️ ${count}/${limit}`)
            .join('\n');

        await conn.sendMessage(from, {
            text:
                `╭══〘 *⚠️ WARN LIST* 〙═⊷\n` +
                `┃❍ *Total warned:* ${entries.length}\n` +
                `┃❍ *Warn limit:* ${limit}\n` +
                `┃\n` + list + `\n` +
                `╰══════════════════⊷`,
            contextInfo: { mentionedJid: entries.map(([jid]) => jid) }
        }, { quoted: m });
        return;
    }

    if (command === 'clearwarns') {
        if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);
        let target;
        if (m.mentionedJid?.[0]) target = m.mentionedJid[0];
        else if (m.quoted?.sender) target = m.quoted.sender;
        if (target) {
            if (!chat.warn?.[target]) return reply(`⚠️ This user has no warnings.`);
            delete chat.warn[target];
            return reply(`✅ All warnings cleared for @${target.split('@')[0]}`, false, { contextInfo: { mentionedJid: [target] } });
        }
        chat.warn = {};
        return reply(`✅ All warnings cleared for everyone in this group.`);
    }
};

eagleplug.command = ['warnlimit', 'warnlist', 'warnings', 'clearwarns'];
eagleplug.tags = ['group'];
eagleplug.help = ['warnlimit [n]', 'warnlist', 'clearwarns [@user]'];
module.exports = eagleplug;
