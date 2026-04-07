const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, command, args, isOwner, isGroupOwner, from, db }) => {
    if (!m.isGroup) return reply(global.mess?.group || '❌ Group only.');
    if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
    if (!args[0]) return reply(S(`⚙️ ${command}`, [`*Usage:* .${command} on/off`]));

    const val = args[0] === 'on';
    if (args[0] !== 'on' && args[0] !== 'off') return reply('Use on or off');

    if (command === 'antilink') {
        db.data.chats[from].antilink = val;
    } else if (command === 'antilinkgc') {
        db.data.chats[from].antilinkgc = val;
    } else if (command === 'autoswview' || command === 'autostatusview') {
        global.statusview = val;
    }

    return reply(S(`✅ ${command}`, [`*Status:* ${args[0].toUpperCase()}`]));
};

eagleplug.help = ['antilink'];
eagleplug.tags = ['group'];
eagleplug.command = ['antilink', 'antilinkgc', 'autoswview', 'autostatusview'];
module.exports = eagleplug;
