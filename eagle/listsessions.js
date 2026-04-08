const fs = require('fs');
const path = require('path');

const SESSIONS_DIR = path.join(__dirname, '../library/database/eaglesessions');

let eagleplug = async (m, { conn, reply, isOwner }) => {
    if (!isOwner) return reply(global.mess.owner);

    let savedSessions = [];
    if (fs.existsSync(SESSIONS_DIR)) {
        savedSessions = fs.readdirSync(SESSIONS_DIR)
            .filter(f => f.startsWith('session_'))
            .map(f => f.replace('session_', ''));
    }

    let activeNumbers = Object.keys(global.subBots || {});

    if (savedSessions.length === 0 && activeNumbers.length === 0) {
        return reply('📭 No rent bot sessions found.\n\nUse *' + global.xprefix + 'rentbot <number>* to create one.');
    }

    let lines = [];
    let allNumbers = [...new Set([...savedSessions, ...activeNumbers])];
    allNumbers.sort();

    for (let num of allNumbers) {
        let status;
        let sub = global.subBots?.[num];
        if (sub && typeof sub === 'object' && sub.user) {
            status = '🟢 Connected';
        } else if (sub === 'starting') {
            status = '🟡 Starting...';
        } else if (sub === 'reconnecting') {
            status = '🟠 Reconnecting...';
        } else if (savedSessions.includes(num)) {
            status = '⚪ Saved (offline)';
        } else {
            status = '🔴 Unknown';
        }
        lines.push(`• +${num} — ${status}`);
    }

    reply(`📋 *Rent Bot Sessions (${allNumbers.length}):*\n\n${lines.join('\n')}\n\n━━━━━━━━━━━━━━━━━━━━━\n🗑️ *${global.xprefix}delrent <number>* — Remove a session\n➕ *${global.xprefix}rentbot <number>* — Add new`);
};

eagleplug.command = ['listsessions', 'sessions', 'rentslist', 'listrent'];
eagleplug.tags = ['owner'];
eagleplug.help = ['listsessions'];

module.exports = eagleplug;
