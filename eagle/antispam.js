const _spamTracker = new Map(); // jid → { count, firstMsg, warned }

let eagleplug = async (m, { conn, reply, text, command, isAdmins, isOwner, isGroup, participants, isBotAdmins, from, sender }) => {
    if (!isGroup) return reply(`❌ Group only command.`);

    if (command === 'antispam') {
        const chat = global.db?.data?.chats?.[from];
        if (!chat) return reply('❌ Chat data not found.');

        const current = chat.antispam || false;
        if (!text) {
            return reply(
                `╭══〘 *🛡️ ANTI-SPAM* 〙═⊷\n` +
                `┃❍ *Status:* ${current ? '🟢 ON' : '🔴 OFF'}\n` +
                `┃❍ *Threshold:* ${chat.antispamMax || 5} msgs / ${chat.antispamSec || 5}s\n` +
                `┃❍ *Action:* ${chat.antispamAction || 'warn'}\n` +
                `┃\n` +
                `┃ Toggle: *.antispam on/off*\n` +
                `┃ Set limit: *.antispam 5 5* (msgs/secs)\n` +
                `┃ Action: *.antispam action kick/warn/mute*\n` +
                `╰══════════════════⊷`
            );
        }

        if (!isAdmins && !isOwner) return reply(`❌ Admin only.`);

        if (text === 'on') {
            chat.antispam = true;
            if (!chat.antispamMax) chat.antispamMax = 5;
            if (!chat.antispamSec) chat.antispamSec = 5;
            if (!chat.antispamAction) chat.antispamAction = 'warn';
            return reply(`✅ Anti-Spam *enabled*.\n> Limit: ${chat.antispamMax} msgs in ${chat.antispamSec}s → *${chat.antispamAction}*`);
        }
        if (text === 'off') {
            chat.antispam = false;
            return reply(`❌ Anti-Spam *disabled*.`);
        }

        if (text.startsWith('action ')) {
            const action = text.split(' ')[1];
            if (!['warn', 'kick', 'mute'].includes(action)) return reply(`❌ Action must be: warn / kick / mute`);
            chat.antispamAction = action;
            return reply(`✅ Anti-Spam action set to *${action}*.`);
        }

        const parts = text.split(' ');
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
            chat.antispamMax = parseInt(parts[0]);
            chat.antispamSec = parseInt(parts[1]);
            return reply(`✅ Anti-Spam limit: *${chat.antispamMax}* messages in *${chat.antispamSec}* seconds.`);
        }

        return reply(`❌ Invalid usage. Type *.antispam* to see options.`);
    }
};

// Spam enforcement — hooked into every message via eagle.js passive check
eagleplug._checkSpam = async (conn, m, from, sender, isBotAdmins, isAdmins, isOwner) => {
    if (!m.isGroup) return;
    const chat = global.db?.data?.chats?.[from];
    if (!chat?.antispam) return;
    if (isAdmins || isOwner || m.key.fromMe) return;

    const key = `${from}::${sender}`;
    const now = Date.now();
    const limit = chat.antispamMax || 5;
    const windowMs = (chat.antispamSec || 5) * 1000;
    const action = chat.antispamAction || 'warn';

    let entry = _spamTracker.get(key) || { count: 0, firstMsg: now, warned: false };
    if (now - entry.firstMsg > windowMs) {
        entry = { count: 1, firstMsg: now, warned: false };
    } else {
        entry.count++;
    }
    _spamTracker.set(key, entry);

    if (entry.count >= limit) {
        _spamTracker.delete(key);
        const num = sender.split('@')[0];
        if (action === 'kick' && isBotAdmins) {
            await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
            conn.sendMessage(from, { text: `🛡️ @${num} was *kicked* for spamming.`, contextInfo: { mentionedJid: [sender] } }).catch(() => {});
        } else if (action === 'mute' && isBotAdmins) {
            await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
            setTimeout(() => conn.groupParticipantsUpdate(from, [sender], 'add').catch(() => {}), 30000);
            conn.sendMessage(from, { text: `🛡️ @${num} was *muted* (removed + re-added in 30s) for spamming.`, contextInfo: { mentionedJid: [sender] } }).catch(() => {});
        } else {
            const warns = (global.db?.data?.chats?.[from]?.warn?.[sender] || 0) + 1;
            if (global.db?.data?.chats?.[from]) global.db.data.chats[from].warn[sender] = warns;
            conn.sendMessage(from, { text: `⚠️ @${num} slow down! Spamming is not allowed here. *(Warn ${warns})*`, contextInfo: { mentionedJid: [sender] } }).catch(() => {});
        }
    }
};

eagleplug.command = ['antispam', 'spamdetect'];
eagleplug.tags = ['group'];
eagleplug.help = ['antispam on/off'];
module.exports = eagleplug;
