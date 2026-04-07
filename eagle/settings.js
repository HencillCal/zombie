const { S } = require('../library/lib/style');

// Per-bot toggles: any bot owner (bot number OR main owner) can set these
const BOT_TOGGLES = {
    autotyping:  { key: 'autoTyping',  label: 'Auto Typing' },
    unavailable: { key: 'online',     label: 'Unavailable Status' },
    autorecord:  { key: 'autoRecord', label: 'Auto Record' },
};

// Main-owner-only toggles: only 254717459770 can set these
const MAIN_TOGGLES = {
    onlygroup:   { key: 'onlygrub',   label: 'Only Group' },
    onlygc:      { key: 'onlygrub',   label: 'Only Group' },
    onlypc:      { key: 'onlypc',     label: 'Only Private Chat' },
    autobio:     { key: 'autobio',    label: 'Auto Bio' },
};

let eagleplug = async (m, { reply, command, args, q, isBot, isMainOwner, botNumber, db }) => {
    const cmd = command.toLowerCase();
    const toggle = BOT_TOGGLES[cmd] || MAIN_TOGGLES[cmd];
    if (!toggle) return;

    // Per-bot commands: ONLY the bot's own number can set these (no cross-bot control)
    // Main-only commands: isMainOwner (only 254717459770)
    if (BOT_TOGGLES[cmd] && !isBot) return reply(global.mess?.owner || '❌ This can only be set by the bot itself.');
    if (MAIN_TOGGLES[cmd] && !isMainOwner) return reply(global.mess?.owner || '❌ Owner only.');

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
