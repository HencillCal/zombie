if (!global.afkUsers) global.afkUsers = {};

let eagleplug = async (m, { conn, reply, text, command }) => {
    let user = m.sender;
    let reason = text || 'No reason given';

    global.afkUsers[user] = {
        reason: reason,
        time: Date.now()
    };

    reply(`✅ @${user.split('@')[0]} is now AFK.\n📝 Reason: ${reason}`, null, { mentions: [user] });
};

eagleplug.before = async (m, { conn }) => {
    if (!global.afkUsers) global.afkUsers = {};

    let user = m.sender;
    if (global.afkUsers[user]) {
        let afkData = global.afkUsers[user];
        let duration = formatDuration(Date.now() - afkData.time);
        delete global.afkUsers[user];
        m.reply(`👋 @${user.split('@')[0]} is back online!\n⏱️ Was AFK for: ${duration}`, null, { mentions: [user] });
    }

    if (m.mentionedJid && m.mentionedJid.length > 0) {
        for (let mentioned of m.mentionedJid) {
            if (global.afkUsers[mentioned]) {
                let afkData = global.afkUsers[mentioned];
                let duration = formatDuration(Date.now() - afkData.time);
                m.reply(`⚠️ @${mentioned.split('@')[0]} is currently AFK.\n📝 Reason: ${afkData.reason}\n⏱️ Since: ${duration} ago`, null, { mentions: [mentioned] });
            }
        }
    }
};

function formatDuration(ms) {
    let seconds = Math.floor(ms / 1000);
    let minutes = Math.floor(seconds / 60);
    let hours = Math.floor(minutes / 60);
    let days = Math.floor(hours / 24);
    seconds %= 60;
    minutes %= 60;
    hours %= 24;
    let parts = [];
    if (days) parts.push(`${days}d`);
    if (hours) parts.push(`${hours}h`);
    if (minutes) parts.push(`${minutes}m`);
    if (seconds) parts.push(`${seconds}s`);
    return parts.join(' ') || '0s';
}

eagleplug.help = ['afk'];
eagleplug.tags = ['group'];
eagleplug.command = ['afk'];

module.exports = eagleplug;
