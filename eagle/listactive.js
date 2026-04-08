let eagleplug = async (m, { conn, args, reply, isOwner, isAdmins, participants }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    const stats = global.chatStats?.[m.chat];
    if (!stats || Object.keys(stats).length === 0) {
        return reply(
            `📊 No activity data recorded yet for this group.\n\n` +
            `The bot counts messages as they come in while it\'s running. ` +
            `Send a few messages in the group and then try again.`
        );
    }

    const memberIds = new Set(participants.map(p => p.id));

    const activeMembers = Object.entries(stats)
        .filter(([id]) => memberIds.has(id))
        .sort((a, b) => b[1] - a[1]);

    if (activeMembers.length === 0) {
        return reply('📊 No active group members tracked yet. (Only messages sent while the bot was running are counted.)');
    }

    const limit = Math.min(activeMembers.length, 20);
    const total = activeMembers.reduce((sum, [, c]) => sum + c, 0);
    const mentions = activeMembers.slice(0, limit).map(([id]) => id);

    let msg =
        `╭══〘 *📊 ACTIVE MEMBERS* 〙═⊷\n` +
        `┃ Group: ${participants.length} members\n` +
        `┃ Tracked: ${activeMembers.length} active\n` +
        `┃ Messages recorded: ${total}\n` +
        `╰══════════════════⊷\n\n`;

    activeMembers.slice(0, limit).forEach(([id, count], i) => {
        const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `  ${i + 1}.`;
        const bar = '█'.repeat(Math.min(Math.ceil((count / activeMembers[0][1]) * 8), 8));
        msg += `${medal} @${id.split('@')[0]}\n    ${bar} ${count} msg${count !== 1 ? 's' : ''}\n`;
    });

    if (activeMembers.length > limit) {
        msg += `\n_...and ${activeMembers.length - limit} more members_\n`;
    }

    msg += `\n_Resets when bot restarts. Use regularly for leaderboard accuracy._`;

    await conn.sendMessage(m.chat, { text: msg, mentions }, { quoted: m });
};

eagleplug.command = ['listactive', 'active', 'activeusers'];
eagleplug.tags = ['group'];
eagleplug.help = ['listactive'];

module.exports = eagleplug;
