const fs = require('fs');
const path = require('path');
const CONFIG_PATH = path.join(__dirname, '../config.json');

function loadConfig() {
    try { return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')); } catch { return {}; }
}
function saveConfig(cfg) {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
}

let eagleplug = async (m, { conn, reply, isOwner, botNumber, prefix, command, text }) => {
    const isPrimaryOwner = conn.decodeJid(m.sender).includes(global.primaryOwner);
    if (!isPrimaryOwner) return reply(global.mess.owner);

    const cleanBot = botNumber.replace(/[^0-9]/g, '');

    if (command === 'setbotowner') {
        let target = null;
        if (m.quoted) target = m.quoted.sender?.split('@')[0]?.split(':')[0]?.replace(/[^0-9]/g, '');
        else if (m.mentionedJid?.[0]) target = m.mentionedJid[0].split('@')[0].replace(/[^0-9]/g, '');
        else if (text) target = text.replace(/[^0-9]/g, '');

        if (!target || target.length < 7) return reply(`❌ Provide a number, @mention, or reply.\n\nUsage: *${prefix}setbotowner <number>*`);
        if (target === global.primaryOwner) return reply('❌ Cannot assign primary owner as a session owner.');

        const cfg = loadConfig();
        if (!cfg.sessionOwners) cfg.sessionOwners = {};
        cfg.sessionOwners[cleanBot] = target;
        saveConfig(cfg);
        global.sessionOwners[cleanBot] = target;

        return reply(
            `✅ *Session Owner Set!*\n\n` +
            `🤖 *Bot:* +${cleanBot}\n` +
            `👤 *Owner:* +${target}\n\n` +
            `_They can now command this bot session with full owner access._`
        );
    }

    if (command === 'delbotowner') {
        const cfg = loadConfig();
        if (!cfg.sessionOwners?.[cleanBot]) return reply(`⚠️ No session owner set for this bot.`);
        const old = cfg.sessionOwners[cleanBot];
        delete cfg.sessionOwners[cleanBot];
        saveConfig(cfg);
        delete global.sessionOwners[cleanBot];

        return reply(`✅ Removed *+${old}* as session owner of *+${cleanBot}*.`);
    }

    if (command === 'botownerlist') {
        if (!global.sessionOwners || !Object.keys(global.sessionOwners).length) {
            return reply(`📭 No session owners assigned yet.\n\nUse *${prefix}setbotowner* to assign.`);
        }
        const lines = Object.entries(global.sessionOwners).map(([bot, owner]) => `🤖 +${bot} → 👤 +${owner}`);
        return reply(`*🔑 Bot Session Owners*\n\n${lines.join('\n')}\n\n> Use *${prefix}delbotowner* to remove this session's owner`);
    }
};

eagleplug.command = ['setbotowner', 'delbotowner', 'botownerlist'];
eagleplug.description = 'Assign an owner to a specific bot session';
eagleplug.emoji = '🔑';
eagleplug.category = 'owner';

module.exports = eagleplug;
