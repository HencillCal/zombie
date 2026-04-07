const fs = require('fs');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply }) => {
    const dir = fs.readdirSync('./eagle').filter(f => f.endsWith('.js'));
    if (dir.length < 1) return reply(S('📋 Plugin List', ['*Status:* No plugins found!']));
    const items = [`*Total:* ${dir.length} plugins`, ``];
    dir.forEach((f, i) => items.push(`${i + 1}. ${f.replace('.js', '')}`));
    return reply(S('📋 Plugin List', items));
};

eagleplug.command = ['listplugin', 'listplugins'];
module.exports = eagleplug;
