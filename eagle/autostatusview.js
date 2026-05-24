let eagleplug = async (m, { command, reply, isOwner, prefix, args, conn }) => {
    if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');

    const botNumber = conn.user.id.split('@')[0].split(':')[0];
    if (!global.db.data.settings[botNumber]) global.db.data.settings[botNumber] = {};
    const setting = global.db.data.settings[botNumber];

    // Default permanently ON — undefined means ON
    const viewOn  = setting.autoviewstatus  !== false;
    const reactOn = setting.autoreactstatus !== false;

    if (!args[0]) {
        return reply(
            `╭══〘 *AUTO STATUS* 〙═⊷\n` +
            `┃❍ *Auto View:*   ${viewOn  ? '✅ ON' : '❌ OFF'}\n` +
            `┃❍ *Auto React:*  ${reactOn ? '✅ ON' : '❌ OFF'}\n` +
            `┃❍ _Default: ON for all bots_\n` +
            `╰══════════════════⊷\n\n` +
            `Usage:\n` +
            `• ${prefix}autostatusview on/off\n` +
            `• ${prefix}autostatusreact on/off`
        );
    }

    const val = args[0].toLowerCase();
    if (!['on', 'off'].includes(val)) return reply(`❌ Use *on* or *off*.`);
    const enable = val === 'on';

    if (command === 'autostatusview' || command === 'autoswview' || command === 'autoviewstatus') {
        setting.autoviewstatus = enable;
        await global.db.write();
        return reply(
            `╭══〘 *AUTO STATUS VIEW* 〙═⊷\n` +
            `┃❍ *Status:* ${enable ? '✅ Enabled' : '❌ Disabled'}\n` +
            `┃❍ Bot will ${enable ? 'now automatically view' : 'no longer view'} all statuses.\n` +
            `┃❍ _Applies to this session only. Default is ON._\n` +
            `╰══════════════════⊷`
        );
    }

    if (command === 'autostatusreact' || command === 'autoswreact') {
        setting.autoreactstatus = enable;
        await global.db.write();
        return reply(
            `╭══〘 *AUTO STATUS REACT* 〙═⊷\n` +
            `┃❍ *Status:* ${enable ? '✅ Enabled' : '❌ Disabled'}\n` +
            `┃❍ Bot will ${enable ? 'now automatically react to' : 'no longer react to'} statuses.\n` +
            `┃❍ _Applies to this session only. Default is ON._\n` +
            `╰══════════════════⊷`
        );
    }
};

eagleplug.command = ['autostatusview', 'autostatusreact', 'autoswview', 'autoswreact', 'autoviewstatus'];
eagleplug.tags = ['owner'];
eagleplug.help = ['autostatusview on/off', 'autostatusreact on/off'];

module.exports = eagleplug;
