const defaults = {
    lang: 'en',
    prefix: null,
    notifications: true,
    createdAt: null,
    lastSeen: null,
    aiHistory: [],
    warns: 0,
    banned: false,
    settings: {},
    coins: 0,
    xp: 0,
    level: 1,
    lastDaily: 0,
    totalMessages: 0
};

function getUser(sender) {
    if (!global.db || !global.db.data) return { ...defaults };
    if (!global.db.data.users) global.db.data.users = {};
    if (!global.db.data.users[sender]) {
        global.db.data.users[sender] = {
            ...defaults,
            createdAt: Date.now(),
            lastSeen: Date.now()
        };
    }
    const u = global.db.data.users[sender];
    if (!('coins' in u)) u.coins = 0;
    if (!('xp' in u)) u.xp = 0;
    if (!('level' in u)) u.level = 1;
    if (!('lastDaily' in u)) u.lastDaily = 0;
    if (!('totalMessages' in u)) u.totalMessages = 0;
    u.lastSeen = Date.now();
    return u;
}

function setUser(sender, data) {
    if (!global.db || !global.db.data) return;
    if (!global.db.data.users) global.db.data.users = {};
    global.db.data.users[sender] = {
        ...getUser(sender),
        ...data,
        lastSeen: Date.now()
    };
}

function getUserSetting(sender, key) {
    const user = getUser(sender);
    return user.settings && user.settings[key] !== undefined ? user.settings[key] : null;
}

function setUserSetting(sender, key, value) {
    const user = getUser(sender);
    if (!user.settings) user.settings = {};
    user.settings[key] = value;
    setUser(sender, user);
}

function pushAIHistory(sender, role, content) {
    const user = getUser(sender);
    if (!user.aiHistory) user.aiHistory = [];
    user.aiHistory.push({ role, content, at: Date.now() });
    if (user.aiHistory.length > 20) user.aiHistory = user.aiHistory.slice(-20);
    setUser(sender, user);
}

function getAIHistory(sender) {
    return getUser(sender).aiHistory || [];
}

function clearAIHistory(sender) {
    setUser(sender, { aiHistory: [] });
}

function getLevel(xp) {
    return Math.max(1, Math.floor(xp / 500) + 1);
}

function xpToNextLevel(xp) {
    const cur = getLevel(xp);
    return (cur * 500) - xp;
}

function getLevelTitle(level) {
    if (level >= 50) return '🏆 Legend';
    if (level >= 40) return '💎 Diamond';
    if (level >= 30) return '👑 Master';
    if (level >= 20) return '🥇 Gold';
    if (level >= 10) return '🥈 Silver';
    if (level >= 5)  return '🥉 Bronze';
    return '🌱 Rookie';
}

function addXP(sender, amount) {
    const pts = amount || (3 + Math.floor(Math.random() * 5));
    const user = getUser(sender);
    const oldLevel = getLevel(user.xp);
    user.xp = (user.xp || 0) + pts;
    user.totalMessages = (user.totalMessages || 0) + 1;
    const newLevel = getLevel(user.xp);
    user.level = newLevel;
    return { leveledUp: newLevel > oldLevel, newLevel, oldLevel };
}

function addCoins(sender, amount) {
    const user = getUser(sender);
    user.coins = (user.coins || 0) + amount;
    return user.coins;
}

function removeCoins(sender, amount) {
    const user = getUser(sender);
    if ((user.coins || 0) < amount) return false;
    user.coins -= amount;
    return true;
}

module.exports = {
    getUser, setUser, getUserSetting, setUserSetting,
    pushAIHistory, getAIHistory, clearAIHistory,
    getLevel, xpToNextLevel, getLevelTitle, addXP, addCoins, removeCoins
};
