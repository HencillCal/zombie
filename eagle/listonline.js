let eagleplug = async (m, { conn, reply, isOwner, isAdmins, participants }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });
    reply('⏳ Subscribing to presence... please wait ~10 seconds.');

    try {
        if (!conn.presences) conn.presences = {};

        // Subscribe to the group (gets all member presences at once)
        await conn.presenceSubscribe(m.chat).catch(() => {});
        // Also subscribe individually for reliability
        for (const p of participants) {
            await conn.presenceSubscribe(p.id).catch(() => {});
        }

        await new Promise(r => setTimeout(r, 10000));

        const now = Date.now();
        const RECENT_MS = 5 * 60 * 1000;
        const online = [];
        const recentlySeen = [];

        for (const p of participants) {
            const pData =
                conn.presences[m.chat]?.[p.id] ||
                conn.presences[p.id]?.[p.id];
            if (!pData) continue;
            const status = pData.lastKnownPresence;
            const updatedAt = pData.updatedAt || 0;
            if (status === 'available' || status === 'composing' || status === 'recording') {
                online.push({ id: p.id, status });
            } else if (now - updatedAt < RECENT_MS) {
                recentlySeen.push({ id: p.id, updatedAt });
            }
        }

        if (online.length === 0 && recentlySeen.length === 0) {
            await conn.sendMessage(m.chat, { react: { text: '😴', key: m.key } });
            return reply(
                `😴 No members detected online right now.\n\n` +
                `_WhatsApp only reports presence changes — users already online before this command ran won\'t appear. Try again after some chat activity._`
            );
        }

        let msg = `*🟢 Member Presence Report*\n━━━━━━━━━━━━━━━━━━━━━\n`;
        const allMentions = [];

        if (online.length > 0) {
            msg += `\n*🟢 Currently Online (${online.length}):*\n`;
            for (const { id, status } of online) {
                const icon = status === 'composing' ? '✍️' : status === 'recording' ? '🎙️' : '🟢';
                msg += `${icon} @${id.split('@')[0]}\n`;
                allMentions.push(id);
            }
        }

        if (recentlySeen.length > 0) {
            msg += `\n*🕐 Recently Active — last 5 min (${recentlySeen.length}):*\n`;
            recentlySeen.sort((a, b) => b.updatedAt - a.updatedAt);
            for (const { id, updatedAt } of recentlySeen) {
                const ago = Math.round((now - updatedAt) / 1000);
                msg += `⚫ @${id.split('@')[0]} — ${ago}s ago\n`;
                allMentions.push(id);
            }
        }

        msg += `\n━━━━━━━━━━━━━━━━━━━━━\n👥 Checked: ${participants.length} members\n_Users with hidden status won\'t appear._`;

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        await conn.sendMessage(m.chat, { text: msg, mentions: allMentions }, { quoted: m });

    } catch (e) {
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        reply(`❌ Failed: ${e.message}`);
    }
};

eagleplug.command = ['listonline', 'online', 'whoonline'];
eagleplug.tags = ['group'];
eagleplug.help = ['listonline'];

module.exports = eagleplug;
