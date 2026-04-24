const { S } = require('../library/lib/style');

const LEAGUES = {
    'epl': { code: 'PL', name: '🇬🇧 Premier League' },
    'epl-table': { code: 'PL', name: '🇬🇧 Premier League' },
    'laliga': { code: 'PD', name: '🇪🇸 La Liga' },
    'pd-table': { code: 'PD', name: '🇪🇸 La Liga' },
    'bundesliga': { code: 'BL1', name: '🇩🇪 Bundesliga' },
    'bl-table': { code: 'BL1', name: '🇩🇪 Bundesliga' },
    'ligue-1': { code: 'FL1', name: '🇫🇷 Ligue 1' },
    'lg-1': { code: 'FL1', name: '🇫🇷 Ligue 1' },
    'serie-a': { code: 'SA', name: '🇮🇹 Serie A' },
    'sa-table': { code: 'SA', name: '🇮🇹 Serie A' },
};

let eagleplug = async (m, { reply, sendBtn, fetchJson, command, prefix }) => {
    if (command === 'fixtures' || command === 'matches') {
        try {
            await reply(S('⚽ Fixtures', ['*Status:* Fetching fixtures from all leagues...']));
            const leagues = [
                { code: 'PL', label: '🇬🇧 Premier League' },
                { code: 'PD', label: '🇪🇸 La Liga' },
                { code: 'BL1', label: '🇩🇪 Bundesliga' },
                { code: 'SA', label: '🇮🇹 Serie A' },
                { code: 'FL1', label: '🇫🇷 Ligue 1' },
            ];
            let message = `╭══〘 *⚽ Today's Fixtures* 〙═⊷\n`;
            for (const lg of leagues) {
                const d = await fetchJson(`https://api.dreaded.site/api/matches/${lg.code}`);
                const data = d.data;
                if (typeof data === 'string') {
                    message += `┃❍ *${lg.label}:*\n┃  ${data}\n`;
                } else if (Array.isArray(data) && data.length > 0) {
                    message += `┃❍ *${lg.label}:*\n${data.map(m => `┃  ${m.game}\n┃  📅 ${m.date} ⏰ ${m.time} EAT`).join('\n')}\n`;
                } else {
                    message += `┃❍ *${lg.label}:* No matches today\n`;
                }
            }
            message += `╰══════════════════⊷\n_Times in East Africa Time (EAT)_`;
            return sendBtn('⚽ Fixtures', message, [
                { id: `${prefix}epl`, text: '🇬🇧 EPL Table' },
                { id: `${prefix}laliga`, text: '🇪🇸 La Liga Table' },
                { id: `${prefix}fixtures`, text: '🔄 Refresh' },
            ]);
        } catch (e) {
            return reply(S('⚠️ Fixtures Error', [`*Reason:* ${e.message}`]));
        }
    }

    const league = LEAGUES[command];
    if (!league) return;
    try {
        const d = await fetchJson(`https://api.dreaded.site/api/standings/${league.code}`);
        const body = `╭══〘 *${league.name} Standings* 〙═⊷\n${d.data}\n╰══════════════════⊷`;
        return sendBtn(`${league.name}`, body, [
            { id: `${prefix}fixtures`, text: '⚽ Today\'s Fixtures' },
            { id: `${prefix}${command}`, text: '🔄 Refresh' },
        ]);
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['football'];
eagleplug.tags = ['fun'];
eagleplug.command = ['epl', 'epl-table', 'laliga', 'pd-table', 'bundesliga', 'bl-table', 'ligue-1', 'lg-1', 'serie-a', 'sa-table', 'fixtures', 'matches'];
module.exports = eagleplug;
