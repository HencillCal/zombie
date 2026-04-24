const { S } = require('../library/lib/style');

const REMINDERS = new Map();

const parseTime = (str) => {
    const match = str.match(/^(\d+)(s|m|h|d)$/i);
    if (!match) return null;
    const [, num, unit] = match;
    const ms = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
    return parseInt(num) * (ms[unit.toLowerCase()] || 0);
};

let eagleplug = async (m, { conn, reply, command, q, args, prefix, sender, from }) => {

    // ── remind / reminder / remin ─────────────────────────────────────
    if (['remind', 'reminder', 'remin'].includes(command)) {
        if (!q) return reply(S('⏰ Reminder', [
            `*Usage:* ${prefix}${command} <time> <message>`,
            `*Time formats:* 30s, 5m, 2h, 1d`,
            `*Example:* ${prefix}remind 30m Take medicine`,
            `*Example:* ${prefix}remind 1h Call mom`,
        ]));

        const timeStr = args[0];
        const message = args.slice(1).join(' ');

        if (!timeStr || !message) return reply(S('⚠️ Format Error', [
            `*Usage:* ${prefix}${command} <time> <message>`,
            `*Example:* ${prefix}remind 10m Call the doctor`,
        ]));

        const ms = parseTime(timeStr);
        if (!ms || ms < 5000) return reply(S('⚠️ Invalid Time', [
            `*Format:* 30s, 5m, 2h, 1d`,
            `*Minimum:* 5 seconds`,
        ]));

        if (ms > 86400000 * 7) return reply(S('⚠️ Too Far', ['*Maximum:* 7 days from now']));

        const dueTime = new Date(Date.now() + ms);
        const dueStr = dueTime.toLocaleString('en-US', { hour12: true, hour: 'numeric', minute: '2-digit', day: 'numeric', month: 'short' });

        const key = `${sender}_${Date.now()}`;
        REMINDERS.set(key, { sender, from, message, due: Date.now() + ms });

        const timer = setTimeout(async () => {
            try {
                await conn.sendMessage(from, {
                    text: `╭══〘 *⏰ REMINDER* 〙═⊷\n┃❍ @${sender.split('@')[0]}\n┃❍ *Message:* ${message}\n╰══════════════════`,
                    mentions: [sender],
                }, { quoted: m });
            } catch (_) {}
            REMINDERS.delete(key);
        }, ms);

        // Store timer reference (will be cleared on process restart)
        REMINDERS.set(key, { ...REMINDERS.get(key), timer });

        return reply(S('✅ Reminder Set', [
            `*Message:* ${message}`,
            `*Time:* ${timeStr} from now`,
            `*Due at:* ${dueStr}`,
            `*Note:* Reminder will be lost if bot restarts`,
        ]));
    }
};

eagleplug.help = ['remind'];
eagleplug.tags = ['utility'];
eagleplug.command = ['remind', 'reminder', 'remin'];
module.exports = eagleplug;
