let eagleplug = async (m, { conn, text, reply, isOwner, isAdmins, prefix, command }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    if (!text) return reply(
        `⏱️ *Timer Command*\n\nUsage: ${prefix + command} <seconds> <message>\n\nExample:\n• ${prefix}timer 60 Time is up!\n• ${prefix}timer 300 Meeting starts now!`
    );

    let parts = text.split(' ');
    let seconds = parseInt(parts[0]);
    let message = parts.slice(1).join(' ') || '⏰ Time is up!';

    if (isNaN(seconds) || seconds <= 0) return reply('❌ Please provide a valid number of seconds.');
    if (seconds > 86400) return reply('❌ Maximum timer is 24 hours (86400 seconds).');

    let mins = Math.floor(seconds / 60);
    let secs = seconds % 60;
    reply(`⏱️ *Timer set!*\n\n⏳ Duration: *${mins > 0 ? mins + 'm ' : ''}${secs > 0 ? secs + 's' : ''}*\n📢 Message: _${message}_`);

    setTimeout(async () => {
        try {
            await conn.sendMessage(m.chat, {
                text: `⏰ *Timer Alert!*\n\n📢 ${message}\n\n_Timer set by @${m.sender.split('@')[0]}_`,
                mentions: [m.sender]
            }, { quoted: m });
        } catch (e) {
            console.error('Timer error:', e.message);
        }
    }, seconds * 1000);
};

eagleplug.command = ['timer', 'countdown'];
eagleplug.tags = ['group'];
eagleplug.help = ['timer <seconds> <message>'];

module.exports = eagleplug;
