let eagleplug = async (m, { conn, reply, isOwner, isAdmins, participants, groupAdmins, prefix }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    const stats = global.chatStats?.[m.chat] || {};
    const botId = conn.decodeJid(conn.user.id);
    const adminSet = new Set(groupAdmins);

    const totalTracked = Object.values(stats).reduce((a, b) => a + b, 0);
    if (totalTracked === 0) {
        return reply(
            `📊 *No messages tracked yet for this group.*\n\n` +
            `The bot counts messages as they arrive while running. ` +
            `Let the group chat for a while, then use this command to see who hasn\'t spoken.\n\n` +
            `_Tip: The more messages tracked, the more accurate the results._`
        );
    }

    const uptimeSec = Math.floor(process.uptime());
    const uptimeStr = uptimeSec < 3600
        ? `${Math.floor(uptimeSec / 60)}m ${uptimeSec % 60}s`
        : `${Math.floor(uptimeSec / 3600)}h ${Math.floor((uptimeSec % 3600) / 60)}m`;

    // Separate inactive non-admins (kickable) from inactive admins (not kickable)
    const inactiveKickable = [];
    const inactiveAdmins = [];

    for (const p of participants) {
        const id = p.id;
        if (id === botId) continue;            // exclude bot
        if (stats[id] && stats[id] > 0) continue; // active
        if (adminSet.has(id)) {
            inactiveAdmins.push(id);
        } else {
            inactiveKickable.push(id);
        }
    }

    const total = inactiveKickable.length + inactiveAdmins.length;
    if (total === 0) {
        return reply(
            `✅ *No inactive members found!*\n` +
            `All ${participants.length} members have sent at least one message.\n` +
            `_(Tracked over ${uptimeStr} of uptime — ${totalTracked} total msgs)_`
        );
    }

    let msg =
        `╭══〘 *😴 INACTIVE MEMBERS* 〙═⊷\n` +
        `┃ Group: ${participants.length} members\n` +
        `┃ Tracked messages: ${totalTracked}\n` +
        `┃ Bot uptime: ${uptimeStr}\n` +
        `╰══════════════════⊷\n\n`;

    const allMentions = [];

    if (inactiveKickable.length > 0) {
        msg += `*🔴 Kickable Inactive (${inactiveKickable.length}):*\n`;
        for (const id of inactiveKickable) {
            msg += `• @${id.split('@')[0]}\n`;
            allMentions.push(id);
        }
    }

    if (inactiveAdmins.length > 0) {
        msg += `\n*🟡 Inactive Admins (${inactiveAdmins.length}) — not kickable:*\n`;
        for (const id of inactiveAdmins) {
            msg += `• @${id.split('@')[0]}\n`;
            allMentions.push(id);
        }
    }

    msg +=
        `\n━━━━━━━━━━━━━━━━━━━━━\n` +
        (inactiveKickable.length > 0
            ? `🗑️ Use *${prefix}kickinactive confirm* to remove the ${inactiveKickable.length} kickable member(s).\n`
            : '') +
        `_Note: Only counts messages received while bot was running._`;

    await conn.sendMessage(m.chat, { text: msg, mentions: allMentions }, { quoted: m });
};

eagleplug.command = ['listinactive', 'inactive', 'inactiveusers', 'lurkers'];
eagleplug.tags = ['group'];
eagleplug.help = ['listinactive'];

module.exports = eagleplug;
