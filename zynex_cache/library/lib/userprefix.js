const fs = require('fs');
const path = require('path');

const FILE = path.resolve(__dirname, '../database/userprefix.json');

// In-memory Map is the primary store — survives file write failures for current session
const cache = new Map();

// Load file into cache once on startup
(function init() {
    try {
        if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, '{}');
        const data = JSON.parse(fs.readFileSync(FILE, 'utf8'));
        for (const [k, v] of Object.entries(data)) cache.set(String(k).trim(), v);
    } catch (e) {
        console.error('[userprefix] Failed to load prefix file:', e.message);
    }
})();

function save() {
    try {
        fs.writeFileSync(FILE, JSON.stringify(Object.fromEntries(cache), null, 2));
    } catch (e) {
        console.error('[userprefix] Failed to save prefix file:', e.message);
    }
}

// Returns the stored prefix string, or null if not set (never returns undefined)
function getPrefix(number) {
    const key = String(number).trim();
    return cache.has(key) ? cache.get(key) : null;
}

function setPrefix(number, prefix) {
    const key = String(number).trim();
    cache.set(key, prefix);
    save();
}

function resetPrefix(number) {
    const key = String(number).trim();
    cache.delete(key);
    save();
}

function listAll() {
    return Object.fromEntries(cache);
}

module.exports = { getPrefix, setPrefix, resetPrefix, listAll };
