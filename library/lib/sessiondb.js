const fs = require('fs');
const path = require('path');
const { AsyncLocalStorage } = require('async_hooks');
const { Low, JSONFile } = require('./lowdb');

const DATABASE_DIR = path.resolve(__dirname, '../database');
const DEFAULT_DATABASE_FILE = path.join(DATABASE_DIR, 'database.json');
const SESSION_DATABASE_DIR = path.join(DATABASE_DIR, 'sessions');

const defaultDb = new Low(new JSONFile(DEFAULT_DATABASE_FILE));
const sessionDbContext = new AsyncLocalStorage();
const sessionDbs = new Map();
let defaultLoadPromise = null;

function emptyData() {
    return {
        sticker: {},
        database: {},
        game: {},
        others: {},
        users: {},
        chats: {},
        settings: {}
    };
}

function normalize(data) {
    return { ...emptyData(), ...(data || {}) };
}

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

async function loadDefaultDatabase() {
    if (defaultDb.data !== null) return defaultDb.data;
    if (!defaultLoadPromise) {
        defaultLoadPromise = (async () => {
            await defaultDb.read();
            defaultDb.data = normalize(defaultDb.data);
            return defaultDb.data;
        })();
    }
    return defaultLoadPromise;
}

async function getSessionDatabase(phoneNumber) {
    const key = String(phoneNumber).replace(/[^0-9]/g, '');
    if (!key) throw new Error('Invalid WhatsApp session number');
    if (sessionDbs.has(key)) return sessionDbs.get(key);

    const legacy = await loadDefaultDatabase();
    // Do not copy users, chats, stickers, or scheduled jobs between bot
    // accounts. Only carry over this bot's own legacy settings, if present.
    const seed = emptyData();
    const botJid = `${key}@s.whatsapp.net`;
    if (legacy.settings?.[key]) seed.settings[key] = clone(legacy.settings[key]);
    if (legacy.settings?.[botJid]) seed.settings[botJid] = clone(legacy.settings[botJid]);
    fs.mkdirSync(SESSION_DATABASE_DIR, { recursive: true });
    const db = new Low(new JSONFile(path.join(SESSION_DATABASE_DIR, `session_${key}.json`)));
    await db.read();
    if (db.data === null) {
        // Preserve current installations on first use; future writes are isolated.
        db.data = seed;
        await db.write();
    } else {
        db.data = normalize(db.data);
    }
    sessionDbs.set(key, db);
    return db;
}

function currentDatabase() {
    return sessionDbContext.getStore() || defaultDb;
}

// Existing commands use global.db. The proxy routes those reads/writes to the
// database for the WhatsApp connection currently processing the message.
const databaseProxy = new Proxy(defaultDb, {
    get(_target, property) {
        const db = currentDatabase();
        const value = db[property];
        return typeof value === 'function' ? value.bind(db) : value;
    },
    set(_target, property, value) {
        currentDatabase()[property] = value;
        return true;
    },
    has(_target, property) {
        return property in currentDatabase();
    }
});

function getAllSessionDatabases() {
    return sessionDbs.values();
}

module.exports = {
    defaultDb,
    databaseProxy,
    sessionDbContext,
    loadDefaultDatabase,
    getSessionDatabase,
    getAllSessionDatabases
};