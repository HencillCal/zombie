let eagleplug = async (m, { conn, reply, args, isOwner, isBotAdmins, participants, groupAdmins, prefix }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isOwner) return reply(global.mess.owner);
    if (!isBotAdmins) return reply(global.mess.botAdmin);

    const stats = global.chatStats?.[m.chat] || {};
    const botId = conn.decodeJid(conn.user.id);
    const adminSet = new Set(groupAdmins);
    const ownerNums = new Set([botId.split('@')[0], ...(global.owner || []).map(v => v.replace(/[^0-9]/g, ''))]);

    const totalTracked = Object.values(stats).reduce((a, b) => a + b, 0);
    if (totalTracked === 0) {
        return reply(
            `📊 *No messages tracked yet.*\n\n` +
            `The bot needs to observe chat activity first before it can identify inactive members.\n` +
            `Run *${prefix}listinactive* after some group activity to preview who will be kicked.`
        );
    }

    // Build kickable list — exclude bot, owners, admins, active members
    const toKick = participants.filter(p => {
        if (p.id === botId) return false;
        if (adminSet.has(p.id)) return false;
        if (ownerNums.has(p.id.split('@')[0])) return false;
        return !stats[p.id] || stats[p.id] === 0;
    }).map(p => p.id);

    if (toKick.length === 0) {
        return reply('✅ *No inactive non-admin members to kick.*\nEveryone who can be kicked has been active.');
    }

    // Require explicit confirmation
    const confirmed = args[0]?.toLowerCase() === 'confirm';
    if (!confirmed) {
        const uptimeSec = Math.floor(process.uptime());
        const uptimeStr = uptimeSec < 3600
            ? `${Math.floor(uptimeSec / 60)}m ${uptimeSec % 60}s`
            : `${Math.floor(uptimeSec / 3600)}h ${Math.floor((uptimeSec % 3600) / 60)}m`;

        return reply(
            `╭══〘 *⚠️ KICK INACTIVE — CONFIRM* 〙═⊷\n` +
            `┃❍ *Will kick:* ${toKick.length} member(s)\n` +
            `┃❍ *Tracking period:* ${uptimeStr} uptime\n` +
            `┃❍ *Total msgs tracked:* ${totalTracked}\n` +
            `┃❍ *Admins/owners excluded:* ✅\n` +
            `╰══════════════════⊷\n\n` +
            `⚠️ *This will permanently remove ${toKick.length} member(s)!*\n\n` +
            `To proceed, send:\n*${prefix}kickinactive confirm*`
        );
    }

    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });
    reply(`⏳ Kicking ${toKick.length} inactive member(s) one by one...\n_Admins and owners are excluded._`);

    let success = 0, fail = 0;
    const failed = [];

    for (const jid of toKick) {
        try {
            await conn.groupParticipantsUpdate(m.chat, [jid], 'remove');
            success++;
        } catch (e) {
            fail++;
            failed.push(jid);
        }
        // Small delay between each kick to avoid rate limits
        await new Promise(r => setTimeout(r, 800));
    }

    await conn.sendMessage(m.chat, { react: { text: success > 0 ? '✅' : '❌', key: m.key } });

    let resultMsg =
        `╭══〘 *🗑️ KICK INACTIVE DONE* 〙═⊷\n` +
        `┃❍ *Kicked:* ${success}\n` +
        `┃❍ *Failed:* ${fail}\n` +
        `┃❍ *Remaining:* ~${participants.length - success}\n` +
        `╰══════════════════⊷`;

    if (failed.length > 0) {
        resultMsg += `\n\n*⚠️ Could not kick (${failed.length}):*\n`;
        for (const id of failed) resultMsg += `• @${id.split('@')[0]}\n`;
        await conn.sendMessage(m.chat, { text: resultMsg, mentions: failed }, { quoted: m });
    } else {
        reply(resultMsg);
    }
};

eagleplug.command = ['kickinactive', 'purgeinactive', 'removeinactive'];
eagleplug.tags = ['owner'];
eagleplug.help = ['kickinactive'];

module.exports = eagleplug;
