const { S } = require('../library/lib/style');
const { saveJob, deleteJob, deleteJobsByChat, listJobs } = require('../library/lib/schedulerdb');
const { v4: uuidv4 } = require('uuid');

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

    if (['setdaily', 'dailyschedule'].includes(command)) {
        if (!q || args.length < 1) return reply(S('📅 Daily Schedule', [
            `*Usage:* ${prefix}setdaily <HH:MM> <message>`,
            `*Example:* ${prefix}setdaily 08:00 Good morning everyone!`,
            `*Note:* Time is in Nairobi timezone (EAT)`,
            `*To stop:* ${prefix}setdaily stop`,
            `*List:* ${prefix}listschedules`,
        ]));

        if (args[0].toLowerCase() === 'stop') {
            const jobs = listJobs(from).filter(j => j.type === 'daily');
            if (!jobs.length) return reply('❌ No daily schedule found for this chat.');
            for (const job of jobs) {
                const running = global._scheduledJobs.get(job.id);
                if (running) clearInterval(running.timer);
                global._scheduledJobs.delete(job.id);
                deleteJob(job.id);
            }
            return reply(`✅ Stopped *${jobs.length}* daily schedule(s).`);
        }

        const [hStr, mStr] = (args[0] || '08:00').split(':');
        const h = parseInt(hStr), mn = parseInt(mStr);
        if (isNaN(h) || isNaN(mn) || h < 0 || h > 23 || mn < 0 || mn > 59) {
            return reply('❌ Invalid time. Use HH:MM format (e.g., 08:30)');
        }

        const message = args.slice(1).join(' ');
        if (!message) return reply(`❌ Please include a message after the time.\n\nExample: ${prefix}setdaily 08:00 Good morning!`);

        deleteJobsByChat(from, 'daily');
        const existing = [...global._scheduledJobs.values()].filter(j => j.chat === from && j.type === 'daily');
        existing.forEach(j => { clearInterval(j.timer); global._scheduledJobs.delete(j.id); });

        const id = `daily:${from}:${Date.now()}`;
        const job = { id, type: 'daily', chat: from, message, hour: h, minute: mn, createdBy: sender, createdAt: Date.now() };
        saveJob(job);

        const interval = setInterval(async () => {
            const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Nairobi' }));
            if (now.getHours() === h && now.getMinutes() === mn) {
                await conn.sendMessage(from, { text: `📅 *Daily Schedule*\n\n${message}` }).catch(() => {});
            }
        }, 60000);
        global._scheduledJobs.set(id, { timer: interval, ...job });

        return reply(S('✅ Daily Schedule Set', [
            `*Time:* ${args[0]} EAT (Nairobi)`,
            `*Message:* ${message}`,
            `*Repeats:* Every day`,
            `*Persists:* Yes — survives bot restarts ✅`,
            `*To stop:* ${prefix}setdaily stop`,
        ]));
    }

    if (command === 'schedulepost') {
        if (!q || args.length < 2) return reply(S('📤 Schedule Post', [
            `*Usage:* ${prefix}schedulepost <time> <message>`,
            `*Example:* ${prefix}schedulepost 30m Announcement: Meeting at 5PM!`,
            `*Time units:* s, m, h, d`,
            `*List:* ${prefix}listschedules`,
        ]));

        const timeStr = args[0];
        const message = args.slice(1).join(' ');
        const ms = parseTime(timeStr);
        if (!ms) return reply('❌ Invalid time format. Use: 10s, 5m, 2h, 1d');

        const fireAt = Date.now() + ms;
        const fireAtStr = new Date(fireAt).toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' });
        const id = `post:${from}:${Date.now()}`;
        const job = { id, type: 'once', chat: from, message, fireAt, createdBy: sender, createdAt: Date.now() };
        saveJob(job);

        const timer = setTimeout(async () => {
            deleteJob(id);
            global._scheduledJobs.delete(id);
            await conn.sendMessage(from, { text: `📣 *Scheduled Post*\n\n${message}` }).catch(() => {});
        }, ms);
        global._scheduledJobs.set(id, { timer, ...job });

        return reply(S('✅ Post Scheduled', [
            `*Message:* ${message}`,
            `*Will post in:* ${timeStr}`,
            `*At:* ${fireAtStr}`,
            `*Persists:* Yes — survives bot restarts ✅`,
        ]));
    }

    if (command === 'listschedules' || command === 'myschedules') {
        const jobs = listJobs(from);
        if (!jobs.length) return reply(`📅 *Schedules*\n\nNo schedules set for this chat.\n\nUse ${prefix}setdaily or ${prefix}schedulepost to add one.`);
        let text = `📅 *Active Schedules (${jobs.length})*\n━━━━━━━━━━━━━━━━━\n`;
        jobs.forEach((j, i) => {
            if (j.type === 'daily') {
                text += `${i + 1}. 🔁 *Daily* at ${String(j.hour).padStart(2,'0')}:${String(j.minute).padStart(2,'0')} EAT\n   📝 ${j.message.slice(0, 50)}${j.message.length > 50 ? '...' : ''}\n`;
            } else {
                const when = new Date(j.fireAt).toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' });
                text += `${i + 1}. ⏰ *Once* at ${when}\n   📝 ${j.message.slice(0, 50)}${j.message.length > 50 ? '...' : ''}\n`;
            }
        });
        return reply(text);
    }
};

eagleplug.command = ['setdaily', 'dailyschedule', 'schedulepost', 'listschedules', 'myschedules'];
eagleplug.tags = ['utility'];
eagleplug.help = ['setdaily <HH:MM> <msg>', 'schedulepost <time> <msg>', 'listschedules'];

module.exports = eagleplug;
