const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply }) => {
    try {
        const response = await axios.get('https://api.github.com/repos/Tennor-modz/conn-system', { timeout: 10000 });
        if (response.status !== 200) return reply(S('⚠️ Repo Error', ['*Reason:* Failed to fetch repository data.']));
        const r = response.data;
        return reply(S('📦 Bot Repository', [
            `*Name:* ${r.name}`,
            `*Stars:* ⭐ ${r.stargazers_count}`,
            `*Forks:* 🍴 ${r.forks_count}`,
            `*Watchers:* 👁️ ${r.watchers_count}`,
            `*Language:* ${r.language || 'JavaScript'}`,
            `*Link:* https://github.com/Tennor-modz/conn-system`,
            ``,
            `_Star ⭐, fork 🍴 and deploy the repo!_`,
        ]));
    } catch (error) {
        return reply(S('⚠️ Repo Error', [`*Reason:* ${error.message}`]));
    }
};

eagleplug.help = ['sc'];
eagleplug.tags = ['script'];
eagleplug.command = ['repo'];
module.exports = eagleplug;
