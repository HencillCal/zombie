const { S } = require('../library/lib/style');

const MODES = {
    'disp-1':   { secs: 1 * 24 * 3600,    label: '24 hours' },
    'disp-7':   { secs: 7 * 24 * 3600,    label: '7 days' },
    'disp-90':  { secs: 90 * 24 * 3600,   label: '90 days' },
    'disp-off': { secs: 0,                 label: 'OFF' },
};

let eagleplug = async (m, { conn, reply, command, isOwner, isGroupOwner }) => {
    if (!m.isGroup) return reply(global.mess?.group || '❌ Group only.');
    if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
    const mode = MODES[command];
    if (!mode) return;
    await conn.groupToggleEphemeral(m.chat, mode.secs);
    return reply(S('⏱️ Disappearing Messages', [
        `*Status:* ${mode.secs === 0 ? 'Disabled' : 'Enabled'}`,
        `*Duration:* ${mode.label}`,
    ]));
};

eagleplug.help = ['disappear'];
eagleplug.tags = ['group'];
eagleplug.command = ['disp-1', 'disp-7', 'disp-90', 'disp-off'];
module.exports = eagleplug;
