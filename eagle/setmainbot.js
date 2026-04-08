const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '../config.json');

function loadConfig() {
    try { return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')); } catch { return {}; }
}
function saveConfig(cfg) {
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
}

let eagleplug = async (m, { conn, reply, isOwner, botNumber, prefix, command }) => {
    if (!isOwner) return reply(global.mess.owner);

    const cleanBotNum = botNumber.replace(/[^0-9]/g, '');

    if (command === 'mainbot' || command === 'setmainbot') {
        const cfg = loadConfig();
        cfg.mainBotNumber = cleanBotNum;
        saveConfig(cfg);
        global.mainBotNumber = cleanBotNum;

        return reply(
            `✅ *Main Bot Set!*\n\n` +
            `📱 *Bot Number:* +${cleanBotNum}\n` +
            `🎯 *Effect:* Only this bot will respond to your commands in groups\n` +
            `🤫 *Sub-sessions:* Will stay silent in groups when you command\n\n` +
            `> Use *${prefix}clearmainbot* to remove this restriction`
        );
    }

    if (command === 'clearmainbot') {
        const cfg = loadConfig();
        delete cfg.mainBotNumber;
        saveConfig(cfg);
        global.mainBotNumber = null;

        return reply(
            `✅ *Main Bot restriction cleared!*\n\n` +
            `📢 All connected sessions will now respond to your commands in groups.\n\n` +
            `> Use *${prefix}setmainbot* in a session to restrict again`
        );
    }

    if (command === 'mainbotstatus') {
        if (!global.mainBotNumber) {
            return reply(`📢 *No main bot set.*\n\nAll sessions respond to your commands in groups.\n\n> Use *${prefix}setmainbot* to restrict to this session.`);
        }
        const isMain = cleanBotNum === global.mainBotNumber;
        return reply(
            `🤖 *Main Bot Status*\n\n` +
            `📱 *Main Bot:* +${global.mainBotNumber}\n` +
            `📍 *This session:* +${cleanBotNum} ${isMain ? '✅ *(This is the main bot)*' : '🔇 *(Sub-session — silent in groups)*'}`
        );
    }
};

eagleplug.command = ['setmainbot', 'mainbot', 'clearmainbot', 'mainbotstatus'];
eagleplug.description = 'Set which bot session responds to owner commands in groups';
eagleplug.emoji = '🎯';
eagleplug.category = 'owner';

module.exports = eagleplug;
