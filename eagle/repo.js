const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, sendBtn }) => {
    try {
        const response = await axios.get('https://api.github.com/repos/Tennor-modz/conn-system', { timeout: 10000 });
        if (response.status !== 200) return reply(S('⚠️ Repo Error', ['*Reason:* Failed to fetch repository data.']));
        const r = response.data;
        const body = `╭══〘 *📦 Bot Repository* 〙═⊷\n┃❍ *Name:* ${r.name}\n┃❍ *Stars:* ⭐ ${r.stargazers_count}\n┃❍ *Forks:* 🍴 ${r.forks_count}\n┃❍ *Watchers:* 👁️ ${r.watchers_count}\n┃❍ *Language:* ${r.language || 'JavaScript'}\n╰══════════════════⊷`;
        return sendBtn('📦 Repository', body, [
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '⭐ Star on GitHub', url: 'https://github.com/Tennor-modz/conn-system' }) },
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '🍴 Fork Repo', url: 'https://github.com/Tennor-modz/conn-system/fork' }) },
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Telegram Channel', url: 'https://t.me/Eagle1591' }) },
        ]);
    } catch (error) {
        return reply(S('⚠️ Repo Error', [`*Reason:* ${error.message}`]));
    }
};

eagleplug.help = ['sc'];
eagleplug.tags = ['script'];
eagleplug.command = ['repo'];
module.exports = eagleplug;
