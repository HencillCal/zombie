const { S } = require('../library/lib/style');

if (!global._scheduledJobs) global._scheduledJobs = new Map();

function parseTime(str) {
    const match = str.match(/^(\d+)(s|m|h|d)$/i);
    if (!match) return null;
    const val = parseInt(match[1]);
    const unit = match[2].toLowerCase();
    const mult = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
    return val * mult[unit];
}

let eagleplug = async (m, { conn, reply, command, q, args, prefix, from, sender }) => {

    // ── setdaily / dailyschedule ─────────────────────────────────────
    if (['setdaily', 'dailyschedule'].includes(command)) {
        if (!q || args.length < 2) return reply(S('📅 Daily Schedule', [
            `*Usage:* ${prefix}setdaily <HH:MM> <message>`,
            `*Example:* ${prefix}setdaily 08:00 Good morning everyone!`,
            `*Note:* Time is in Nairobi timezone (EAT)`,
            `*To stop:* ${prefix}setdaily stop`,
        ]));

        if (args[0].toLowerCase() === 'stop') {
            const key = `daily:${from}`;
            const job = global._scheduledJobs.get(key);
            if (job) {
                clearInterval(job.timer);
                global._scheduledJobs.delete(key);
                return reply('✅ Daily schedule stopped.');
            }
            return reply('❌ No daily schedule found for this chat.');
        }

        const [hStr, mStr] = (args[0] || '08:00').split(':');
        const h = parseInt(hStr), mn = parseInt(mStr);
        if (isNaN(h) || isNaN(mn) || h < 0 || h > 23 || mn < 0 || mn > 59) {
            return reply('❌ Invalid time. Use HH:MM format (e.g., 08:30)');
        }

        const message = args.slice(1).join(' ');

        const fire = () => {
            const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Nairobi' }));
            return now.getHours() === h && now.getMinutes() === mn;
        };

        const key = `daily:${from}`;
        const existing = global._scheduledJobs.get(key);
        if (existing) clearInterval(existing.timer);

        const interval = setInterval(async () => {
            if (fire()) {
                await conn.sendMessage(from, { text: `📅 *Daily Schedule*\n\n${message}` }).catch(() => {});
            }
        }, 60000);

        global._scheduledJobs.set(key, { timer: interval, message, time: args[0], chat: from });

        return reply(S('✅ Daily Schedule Set', [
            `*Time:* ${args[0]} EAT (Nairobi)`,
            `*Message:* ${message}`,
            `*Repeats:* Every day`,
            `*To stop:* ${prefix}setdaily stop`,
        ]));
    }

    // ── schedulepost ─────────────────────────────────────────────────
    if (command === 'schedulepost') {
        if (!q || args.length < 2) return reply(S('📤 Schedule Post', [
            `*Usage:* ${prefix}schedulepost <time> <message>`,
            `*Example:* ${prefix}schedulepost 30m Announcement: Meeting at 5PM!`,
            `*Time units:* s, m, h, d`,
        ]));

        const timeStr = args[0];
        const message = args.slice(1).join(' ');
        const ms = parseTime(timeStr);
        if (!ms) return reply('❌ Invalid time format. Use: 10s, 5m, 2h, 1d');

        const fireAt = new Date(Date.now() + ms).toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' });
        const jobId  = `post:${from}:${Date.now()}`;

        const timer = setTimeout(async () => {
            global._scheduledJobs.delete(jobId);
            await conn.sendMessage(from, { text: `📣 *Scheduled Post*\n\n${message}` }).catch(() => {});
        }, ms);

        global._scheduledJobs.set(jobId, { timer, message, fireAt, chat: from });

        return reply(S('✅ Post Scheduled', [
            `*Message:* ${message}`,
            `*Will post in:* ${timeStr}`,
            `*At:* ${fireAt}`,
        ]));
    }
};

eagleplug.command = ['setdaily', 'dailyschedule', 'schedulepost'];
eagleplug.tags = ['utility'];
eagleplug.help = ['setdaily <HH:MM> <msg>', 'schedulepost <time> <msg>'];

module.exports = eagleplug;
