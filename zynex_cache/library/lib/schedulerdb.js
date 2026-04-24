const { v4: uuidv4 } = require('uuid');

function getJobs() {
    if (!global.db?.data?.others) global.db.data.others = {};
    if (!global.db.data.others.scheduledJobs) global.db.data.others.scheduledJobs = [];
    return global.db.data.others.scheduledJobs;
}

function saveJob(job) {
    const jobs = getJobs();
    const existing = jobs.findIndex(j => j.id === job.id);
    if (existing >= 0) jobs[existing] = job;
    else jobs.push(job);
}

function deleteJob(id) {
    if (!global.db?.data?.others?.scheduledJobs) return;
    global.db.data.others.scheduledJobs = global.db.data.others.scheduledJobs.filter(j => j.id !== id);
}

function deleteJobsByChat(chat, type) {
    if (!global.db?.data?.others?.scheduledJobs) return;
    global.db.data.others.scheduledJobs = global.db.data.others.scheduledJobs.filter(j => {
        if (j.chat !== chat) return true;
        if (type && j.type !== type) return true;
        return false;
    });
}

function listJobs(chat) {
    return getJobs().filter(j => j.chat === chat);
}

function reloadJobs(conn) {
    if (!global.db?.data?.others?.scheduledJobs) return;
    const jobs = global.db.data.others.scheduledJobs;
    const now = Date.now();
    const toRemove = [];

    if (!global._scheduledJobs) global._scheduledJobs = new Map();

    for (const job of jobs) {
        if (job.type === 'once') {
            if (job.fireAt <= now) {
                toRemove.push(job.id);
                continue;
            }
            const delay = job.fireAt - now;
            const timer = setTimeout(async () => {
                deleteJob(job.id);
                global._scheduledJobs.delete(job.id);
                await conn.sendMessage(job.chat, { text: `📣 *Scheduled Post*\n\n${job.message}` }).catch(() => {});
            }, delay);
            global._scheduledJobs.set(job.id, { timer, ...job });

        } else if (job.type === 'daily') {
            if (global._scheduledJobs.has(job.id)) continue;
            const h = job.hour, mn = job.minute;
            const interval = setInterval(async () => {
                const nowKE = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Nairobi' }));
                if (nowKE.getHours() === h && nowKE.getMinutes() === mn) {
                    await conn.sendMessage(job.chat, { text: `📅 *Daily Schedule*\n\n${job.message}` }).catch(() => {});
                }
            }, 60000);
            global._scheduledJobs.set(job.id, { timer: interval, ...job });
        }
    }

    for (const id of toRemove) deleteJob(id);
    if (toRemove.length) console.log(`[Scheduler] Removed ${toRemove.length} expired job(s).`);
    if (jobs.length) console.log(`[Scheduler] Reloaded ${jobs.length} scheduled job(s).`);
}

module.exports = { saveJob, deleteJob, deleteJobsByChat, listJobs, reloadJobs, getJobs };
