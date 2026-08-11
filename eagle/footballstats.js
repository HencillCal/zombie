const { fetchJson } = require('../library/lib/function');

const leagues = {
  epl: { name: '🇬🇧 𝗣𝗿𝗲𝗺𝗶𝗲𝗿 𝗟𝗲𝗮𝗴𝘂𝗲', standing: 'https://api.brokenvzn.de5.net/api/sports/epl/standings', matches: 'https://api.brokenvzn.de5.net/api/sports/epl/matches', upcoming: 'https://api.brokenvzn.de5.net/api/sports/epl/upcomingmatches' },
  laliga: { name: '🇪🇸 𝗟𝗮 𝗟𝗶𝗴𝗮', standing: 'https://api.brokenvzn.de5.net/api/sports/laliga/standings', matches: 'https://api.brokenvzn.de5.net/api/sports/laliga/matches', upcoming: 'https://api.brokenvzn.de5.net/api/sports/laliga/upcomingmatches' },
  bundesliga: { name: '🇩🇪 𝗕𝘂𝗻𝗱𝗲𝘀𝗹𝗶𝗴𝗮', standing: 'https://api.brokenvzn.de5.net/api/sports/bundesliga/standings', matches: 'https://api.brokenvzn.de5.net/api/sports/bundesliga/matches', upcoming: 'https://api.brokenvzn.de5.net/api/sports/bundesliga/upcomingmatches' },
  seriea: { name: '🇮🇹 𝗦𝗲𝗿𝗶𝗲 𝗔', standing: 'https://api.brokenvzn.de5.net/api/sports/seriea/standings', matches: 'https://api.brokenvzn.de5.net/api/sports/seriea/matches', upcoming: 'https://api.brokenvzn.de5.net/api/sports/seriea/upcomingmatches' },
};

let eagleplug = async (m, { command, reply }) => {
  try {
    if (command === 'fixtures' || command === 'matches') {
      const renderAll = (data) => {
        if (!data?.result?.matches?.length) return 'No matches available';
        return data.result.matches.map(x => `${x.homeTeam} vs ${x.awayTeam}\n${x.status === 'FINISHED' ? `Score: ${x.score} | Winner: ${x.winner}` : `Status: ${x.status}`}\nMatchday: ${x.matchday}`).join('\n\n');
      };
      const [pl, ll, bl, sa] = await Promise.all(Object.values(leagues).map(l => fetchJson(l.matches)));
      let msg = `𝗙𝗼𝗼𝘁𝗯𝗮𝗹𝗹 𝗙𝗶𝘅𝘁𝘂𝗿𝗲𝘀 ⚽\n\n`;
      msg += `🇬🇧 𝗣𝗿𝗲𝗺𝗶𝗲𝗿 𝗟𝗲𝗮𝗴𝘂𝗲:\n${renderAll(pl)}\n\n`;
      msg += `🇪🇸 𝗟𝗮 𝗟𝗶𝗴𝗮:\n${renderAll(ll)}\n\n`;
      msg += `🇩🇪 𝗕𝘂𝗻𝗱𝗲𝘀𝗹𝗶𝗴𝗮:\n${renderAll(bl)}\n\n`;
      msg += `🇮🇹 𝗦𝗲𝗿𝗶𝗲 𝗔:\n${renderAll(sa)}\n\n`;
      return m.reply(msg);
    }

    if (command === 'upcoming') {
      const renderUpcoming = (data) => {
        if (!data?.result?.upcomingMatches?.length) return 'No upcoming matches';
        return data.result.upcomingMatches.map(x => `${x.homeTeam} vs ${x.awayTeam}\nDate: ${x.date}\nMatchday: ${x.matchday}`).join('\n\n');
      };
      const [pl, ll, bl, sa] = await Promise.all(Object.values(leagues).map(l => fetchJson(l.upcoming)));
      let msg = `𝗨𝗽𝗰𝗼𝗺𝗶𝗻𝗴 𝗠𝗮𝘁𝗰𝗵𝗲𝘀 ⚽\n\n`;
      msg += `🇬🇧 𝗣𝗿𝗲𝗺𝗶𝗲𝗿 𝗟𝗲𝗮𝗴𝘂𝗲:\n${renderUpcoming(pl)}\n\n`;
      msg += `🇪🇸 𝗟𝗮 𝗟𝗶𝗴𝗮:\n${renderUpcoming(ll)}\n\n`;
      msg += `🇩🇪 𝗕𝘂𝗻𝗱𝗲𝘀𝗹𝗶𝗴𝗮:\n${renderUpcoming(bl)}\n\n`;
      msg += `🇮🇹 𝗦𝗲𝗿𝗶𝗲 𝗔:\n${renderUpcoming(sa)}\n\n`;
      return m.reply(msg);
    }

    const leagueMap = { 'epl': 'epl', 'epl-table': 'epl', 'laliga': 'laliga', 'pd-table': 'laliga', 'bundesliga': 'bundesliga', 'bl-table': 'bundesliga', 'serie-a': 'seriea', 'sa-table': 'seriea' };
    const key = leagueMap[command];
    if (key) {
      const league = leagues[key];
      const data = await fetchJson(league.standing);
      const standings = data.result.standings;
      let msg = `${league.name} 𝗧𝗮𝗯𝗹𝗲 𝗦𝘁𝗮𝗻𝗱𝗶𝗻𝗴𝘀 ⚽\n\n`;
      msg += standings.map(t => `${t.position}. ${t.team} | P:${t.played} W:${t.won} D:${t.draw} L:${t.lost} | GD:${t.goalDifference} | Pts:${t.points}`).join('\n');
      return m.reply(msg);
    }
  } catch (error) {
    reply('⚠️ Failed to fetch football data. Try again later.');
  }
};

eagleplug.command = ['fixtures', 'matches', 'upcoming', 'epl', 'epl-table', 'laliga', 'pd-table', 'bundesliga', 'bl-table', 'serie-a', 'sa-table'];
eagleplug.tags = ['football'];
eagleplug.help = ['fixtures', 'upcoming', 'epl', 'laliga', 'bundesliga', 'serie-a'];

module.exports = eagleplug;
