const defaults = {
    lang: 'en',
    prefix: null,
    notifications: true,
    createdAt: null,
    lastSeen: null,
    aiHistory: [],
    warns: 0,
    banned: false,
    settings: {}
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
    global.db.data.users[sender].lastSeen = Date.now();
    return global.db.data.users[sender];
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

module.exports = { getUser, setUser, getUserSetting, setUserSetting, pushAIHistory, getAIHistory, clearAIHistory };
