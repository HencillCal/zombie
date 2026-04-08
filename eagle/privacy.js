let eagleplug = async (m, { conn, command, text, reply, isOwner, prefix }) => {
    if (!isOwner) return reply(global.mess.owner);

    const validMain = ['all', 'contacts', 'contact_blacklist', 'none'];
    const val = text?.toLowerCase().trim();

    const helpMap = {
        setlastseen:    { label: '🕐 Last Seen',      options: validMain },
        setonline:      { label: '🟢 Online Status',   options: ['all', 'match_last_seen'] },
        setdpprivacy:   { label: '🖼️ Profile Photo Privacy', options: validMain },
        setstatus:      { label: '📖 Status/Stories',  options: validMain },
        setreceipts:    { label: '✅ Read Receipts',    options: ['all', 'none'] },
        setgroups:      { label: '👥 Group Adds',      options: validMain },
        setcalls:       { label: '📞 Calls',           options: validMain },
    };

    if (command === 'privacy') {
        let msg = `╭━━◆ *PRIVACY SETTINGS* ◆━━╮\n`;
        msg += `┃ Owner only commands:\n┃\n`;
        msg += `┃ ❐➻ *${prefix}setlastseen* <option>\n`;
        msg += `┃ ❐➻ *${prefix}setonline* <option>\n`;
        msg += `┃ ❐➻ *${prefix}setdpprivacy* <option>\n`;
        msg += `┃ ❐➻ *${prefix}setstatus* <option>\n`;
        msg += `┃ ❐➻ *${prefix}setreceipts* <option>\n`;
        msg += `┃ ❐➻ *${prefix}setgroups* <option>\n`;
        msg += `┃ ❐➻ *${prefix}setcalls* <option>\n`;
        msg += `┃\n`;
        msg += `┃ 📌 Options:\n`;
        msg += `┃  all | contacts | contact_blacklist | none\n`;
        msg += `┃  (setonline: all | match_last_seen)\n`;
        msg += `┃  (setreceipts: all | none)\n`;
        msg += `╰━━━━━━━━━━━━━━━━━━━━━╯`;
        return reply(msg);
    }

    const info = helpMap[command];
    if (!info) return;

    if (!val) return reply(
        `${info.label}\n\nUsage: *${prefix}${command} <option>*\n\nOptions: ${info.options.join(' | ')}`
    );

    if (!info.options.includes(val)) {
        return reply(`❌ Invalid option.\nUse: ${info.options.join(' | ')}`);
    }

    try {
        if (command === 'setlastseen')   await conn.updateLastSeenPrivacy(val);
        if (command === 'setonline')     await conn.updateOnlinePrivacy(val);
        if (command === 'setdpprivacy')  await conn.updateProfilePicturePrivacy(val);
        if (command === 'setstatus')     await conn.updateStatusPrivacy(val);
        if (command === 'setreceipts')   await conn.updateReadReceiptsPrivacy(val);
        if (command === 'setgroups')     await conn.updateGroupsAddPrivacy(val);
        if (command === 'setcalls')      await conn.updateCallPrivacy(val);

        reply(`✅ *${info.label}* set to: *${val}*`);
    } catch (e) {
        reply(`❌ Failed: ${e.message}`);
    }
};

eagleplug.command = [
    'privacy',
    'setlastseen',
    'setonline',
    'setdpprivacy',
    'setstatus',
    'setreceipts',
    'setgroups',
    'setcalls',
];
eagleplug.tags = ['owner'];
eagleplug.help = [
    'privacy',
    'setlastseen <option>',
    'setonline <option>',
    'setdpprivacy <option>',
    'setstatus <option>',
    'setreceipts <option>',
    'setgroups <option>',
    'setcalls <option>',
];

module.exports = eagleplug;
