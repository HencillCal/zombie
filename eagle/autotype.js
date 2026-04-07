const { S } = require('../library/lib/style');

let eagleplug = async (m, { command, prefix, q, isOwner, reply }) => {
    if (!isOwner) return reply(S('⛔ Access Denied', ['*Reason:* Owner only command.']));
    if (!q || !['on', 'off'].includes(q)) return reply(S('⌨️ Auto Typing', [`*Usage:* ${prefix}${command} on/off`]));
    global.autoTyping = q === 'on';
    return reply(S('⌨️ Auto Typing', [
        `*Status:* ${q === 'on' ? '🟢 Enabled' : '🔴 Disabled'}`,
    ]));
};

eagleplug.help = ['autotypes'];
eagleplug.tags = ['autotyping'];
eagleplug.command = ['autotype'];
module.exports = eagleplug;
