const cooldowns = new Map();

function isRateLimited(sender, command, limitMs = 3000) {
    const key = `${sender}:${command}`;
    const now = Date.now();
    if (cooldowns.has(key)) {
        const last = cooldowns.get(key);
        if (now - last < limitMs) {
            return Math.ceil((limitMs - (now - last)) / 1000);
        }
    }
    cooldowns.set(key, now);
    return false;
}

module.exports = { isRateLimited };
