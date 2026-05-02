let eagleplug = async (m, { conn, reply, text, command, isAdmins, isOwner, isGroup, from }) => {
    if (!isGroup) return reply(`❌ Group only.`);
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);

    const chat = global.db?.data?.chats?.[from];
    if (!chat) return;

    if (!text) {
        const on = chat.antiraid || false;
        const threshold = chat.antiraidThreshold || 10;
        const windowSec = chat.antiraidWindow || 60;
        const action = chat.antiraidAction || 'lock';
        return reply(
            `╭══〘 *🛡️ ANTI-RAID* 〙═⊷\n` +
            `┃❍ *Status:* ${on ? '🟢 ON' : '🔴 OFF'}\n` +
            `┃❍ *Threshold:* ${threshold} joins in ${windowSec}s\n` +
            `┃❍ *Action:* ${action} (lock/kick/lockandkick)\n` +
            `┃\n` +
            `┃ *.antiraid on/off*\n` +
            `┃ *.antiraid set 10 60* (joins/secs)\n` +
            `┃ *.antiraid action lock/kick/lockandkick*\n` +
            `╰══════════════════⊷`
        );
    }

    if (text === 'on') {
        chat.antiraid = true;
        if (!chat.antiraidThreshold) chat.antiraidThreshold = 10;
        if (!chat.antiraidWindow) chat.antiraidWindow = 60;
        if (!chat.antiraidAction) chat.antiraidAction = 'lock';
        return reply(`🛡️ *Anti-Raid* enabled — if ${chat.antiraidThreshold} members join in ${chat.antiraidWindow}s → *${chat.antiraidAction}*.`);
    }
    if (text === 'off') {
        chat.antiraid = false;
        return reply(`❌ *Anti-Raid* disabled.`);
    }
    if (text.startsWith('action ')) {
        const act = text.split(' ')[1];
        if (!['lock', 'kick', 'lockandkick'].includes(act)) return reply(`❌ Action: lock / kick / lockandkick`);
        chat.antiraidAction = act;
        return reply(`✅ Anti-Raid action set to *${act}*.`);
    }
    if (text.startsWith('set ')) {
        const parts = text.split(' ');
        const joins = parseInt(parts[1]);
        const secs = parseInt(parts[2]);
        if (isNaN(joins) || isNaN(secs) || joins < 2 || secs < 5) return reply(`❌ Example: *.antiraid set 10 60* (10 joins in 60s)`);
        chat.antiraidThreshold = joins;
        chat.antiraidWindow = secs;
        return reply(`✅ Anti-Raid: *${joins} joins in ${secs}s* triggers ${chat.antiraidAction || 'lock'}.`);
    }
    reply(`❌ Unknown option. Type *.antiraid* for usage.`);
};

eagleplug.command = ['antiraid', 'raidprotect', 'antijoin'];
eagleplug.tags = ['group'];
eagleplug.help = ['antiraid on/off', 'antiraid set <joins> <secs>'];
module.exports = eagleplug;
