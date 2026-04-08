if (!global.chatStats) global.chatStats = {};

let eagleplug = async (m, { conn, reply, prefix, command }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);

    let chat = m.chat;
    let stats = global.chatStats[chat];

    if (!stats || Object.keys(stats).length === 0) {
        return reply('📊 No chat statistics available yet. Start chatting and check back later!');
    }

    let sorted = Object.entries(stats)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 15);

    let total = Object.values(stats).reduce((a, b) => a + b, 0);

    let msg = `📊 *CHAT STATISTICS*\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `📨 Total Messages: ${total}\n`;
    msg += `👥 Active Members: ${Object.keys(stats).length}\n\n`;
    msg += `🏆 *Top Active Members:*\n\n`;

    let mentions = [];
    sorted.forEach(([user, count], i) => {
        let medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
        msg += `${medal} @${user.split('@')[0]} - ${count} messages\n`;
        mentions.push(user);
    });

    msg += `\n━━━━━━━━━━━━━━━━━━━━━`;

    await conn.sendMessage(m.chat, { text: msg, mentions: mentions }, { quoted: m });
};

eagleplug.before = async (m) => {
    if (!m.isGroup) return;
    if (!global.chatStats) global.chatStats = {};
    if (!global.chatStats[m.chat]) global.chatStats[m.chat] = {};
    if (!global.chatStats[m.chat][m.sender]) global.chatStats[m.chat][m.sender] = 0;
    global.chatStats[m.chat][m.sender]++;
};

eagleplug.help = ['chatstats'];
eagleplug.tags = ['group'];
eagleplug.command = ['chatstats', 'topactive', 'leaderboard'];

module.exports = eagleplug;
