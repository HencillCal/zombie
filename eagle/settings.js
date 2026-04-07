const { S } = require('../library/lib/style');

const TOGGLES = {
    autotyping:  { key: 'autoTyping',  label: 'Auto Typing' },
    onlygroup:   { key: 'onlygrub',   label: 'Only Group' },
    onlygc:      { key: 'onlygrub',   label: 'Only Group' },
    onlypc:      { key: 'onlypc',     label: 'Only Private Chat' },
    unavailable: { key: 'online',     label: 'Unavailable Status' },
    autorecord:  { key: 'autoRecord', label: 'Auto Record' },
    autobio:     { key: 'autobio',    label: 'Auto Bio' },
};

let eagleplug = async (m, { reply, command, args, q, isOwner, isMainOwner, botNumber, db }) => {
    if (!isMainOwner) return reply(global.mess?.owner || '❌ Owner only.');
    const toggle = TOGGLES[command.toLowerCase()];
    if (!toggle) return;
    if (!args[0]) return reply(S(`⚙️ ${toggle.label}`, [`*Usage:* .${command} on/off`]));
    const val = q === 'on';
    if (q !== 'on' && q !== 'off') return reply(S('⚠️ Invalid', ['*Usage:* on / off']));
    db.data.settings[botNumber][toggle.key] = val;
    return reply(S(`✅ ${toggle.label}`, [`*Status:* ${q.toUpperCase()}`]));
};

eagleplug.help = ['settings'];
eagleplug.tags = ['owner'];
eagleplug.command = ['autotyping', 'onlygroup', 'onlygc', 'onlypc', 'unavailable', 'autorecord', 'autobio'];
module.exports = eagleplug;
