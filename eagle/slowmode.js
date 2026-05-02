let eagleplug = async (m, { conn, reply, text, prefix, command, isAdmins, isOwner, isGroup, from }) => {
    if (!isGroup) return reply(`❌ Group only.`);
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);

    const chat = global.db?.data?.chats?.[from];
    if (!chat) return;

    if (!text) {
        const on = chat.slowmode || false;
        const sec = chat.slowmodeSec || 10;
        return reply(
            `╭══〘 *🐢 SLOW MODE* 〙═⊷\n` +
            `┃❍ *Status:* ${on ? '🟢 ON' : '🔴 OFF'}\n` +
            `┃❍ *Cooldown:* ${sec} seconds\n` +
            `┃❍ *Action:* ${chat.slowmodeAction || 'delete'}\n` +
            `┃\n` +
            `┃ *.slowmode on* — enable\n` +
            `┃ *.slowmode off* — disable\n` +
            `┃ *.slowmode 15* — set cooldown (seconds)\n` +
            `┃ *.slowmode action delete/warn* — action\n` +
            `╰══════════════════⊷`
        );
    }

    if (text === 'on') {
        chat.slowmode = true;
        if (!chat.slowmodeSec) chat.slowmodeSec = 10;
        if (!chat.slowmodeAction) chat.slowmodeAction = 'delete';
        return reply(`🐢 *Slow Mode* enabled — ${chat.slowmodeSec}s cooldown per member.`);
    }
    if (text === 'off') {
        chat.slowmode = false;
        return reply(`✅ *Slow Mode* disabled.`);
    }
    if (text.startsWith('action ')) {
        const act = text.split(' ')[1];
        if (!['delete', 'warn'].includes(act)) return reply(`❌ Action must be: *delete* or *warn*`);
        chat.slowmodeAction = act;
        return reply(`✅ Slow Mode action set to *${act}*.`);
    }
    const secs = parseInt(text);
    if (!isNaN(secs) && secs >= 1 && secs <= 3600) {
        chat.slowmodeSec = secs;
        return reply(`✅ Slow Mode cooldown set to *${secs} seconds*.`);
    }
    reply(`❌ Invalid. Type *.slowmode* for usage.`);
};

eagleplug.command = ['slowmode', 'slowchat', 'msgcooldown'];
eagleplug.tags = ['group'];
eagleplug.help = ['slowmode on/off/[seconds]'];
module.exports = eagleplug;
