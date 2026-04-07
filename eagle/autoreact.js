const { S } = require('../library/lib/style');

let eagleplug = async (m, { isOwner, reply, text }) => {
    if (!isOwner) return reply(S('⛔ Access Denied', ['*Reason:* Owner only command.']));
    const arg = text?.trim().split(' ')[0];
    if (!arg || !['on', 'off'].includes(arg)) return reply(S('⚡ Auto React', [
        `*Usage:* .autoreact on/off`,
        `*Status:* Use 'on' to enable, 'off' to disable`,
    ]));
    if (!global.autoReact) global.autoReact = {};
    global.autoReact[m.chat] = arg === 'on';
    return reply(S('⚡ Auto React', [
        `*Status:* ${arg === 'on' ? '🟢 Enabled' : '🔴 Disabled'}`,
        `*Chat:* ${m.isGroup ? 'This group' : 'Private chat'}`,
    ]));
};

eagleplug.command = ['autoreact'];
eagleplug.tags = ['autoreact'];
eagleplug.help = ['autoreact'];
module.exports = eagleplug;
