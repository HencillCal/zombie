const fs = require('fs');
const path = require('path');

const FILE = path.resolve(__dirname, '../database/userprefix.json');

function load() {
    try {
        if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, '{}');
        return JSON.parse(fs.readFileSync(FILE, 'utf8'));
    } catch { return {}; }
}

function save(data) {
    try { fs.writeFileSync(FILE, JSON.stringify(data, null, 2)); } catch {}
}

function getPrefix(number) {
    const data = load();
    return data[number] || null;
}

function setPrefix(number, prefix) {
    const data = load();
    data[number] = prefix;
    save(data);
}

function resetPrefix(number) {
    const data = load();
    delete data[number];
    save(data);
}

function listAll() {
    return load();
}

module.exports = { getPrefix, setPrefix, resetPrefix, listAll };
