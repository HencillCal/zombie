const fs = require('fs');
const path = require('path');

const SESSIONS_DIR = path.join(__dirname, '../library/database/eaglesessions');

let eagleplug = async (m, { conn, args, reply, isOwner }) => {
    if (!isOwner) return reply(global.mess.owner);

    const targetNumber = args[0] ? args[0].replace(/[^0-9]/g, '') : null;

    if (!targetNumber || targetNumber.length < 10) {
        return reply(`❌ *Usage:* ${global.xprefix}delrent <phone number>\n\n*Example:* ${global.xprefix}delrent 254712345678\n\nThis will disconnect the sub-bot and delete its session.`);
    }

    let disconnected = false;
    if (global.subBots && global.subBots[targetNumber]) {
        try {
            const sub = global.subBots[targetNumber];
            if (sub && typeof sub.logout === 'function') {
                await sub.logout().catch(() => {});
            } else if (sub && typeof sub.end === 'function') {
                sub.end();
            }
        } catch (e) {}
        delete global.subBots[targetNumber];
        disconnected = true;
    }

    // Clean up session owner mapping
    if (global.sessionOwners) {
        const ownerKey = Object.keys(global.sessionOwners).find(k => k === targetNumber || global.sessionOwners[k] === targetNumber);
        if (ownerKey) {
            delete global.sessionOwners[ownerKey];
            try {
                const cfgPath = path.join(__dirname, '../config.json');
                const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
                if (cfg.sessionOwners) {
                    delete cfg.sessionOwners[ownerKey];
                    fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
                }
            } catch (e) {}
        }
    }

    const sessionPath = path.join(SESSIONS_DIR, `session_${targetNumber}`);
    let deleted = false;
    if (fs.existsSync(sessionPath)) {
        try {
            fs.rmSync(sessionPath, { recursive: true, force: true });
            deleted = true;
        } catch (e) {
            return reply(`❌ Failed to delete session files: ${e.message}`);
        }
    }

    if (!disconnected && !deleted) {
        return reply(`⚠️ No active bot or saved session found for +${targetNumber}.`);
    }

    let status = [];
    if (disconnected) status.push('🔌 Disconnected active bot');
    if (deleted) status.push('🗑️ Deleted session files');

    reply(`✅ *Rent session removed for +${targetNumber}*\n\n${status.join('\n')}`);
};

eagleplug.command = ['delrent', 'delsession', 'delbot', 'removerent'];
eagleplug.tags = ['owner'];
eagleplug.help = ['delrent <phone number>'];

module.exports = eagleplug;
