const axios = require('axios');

let eagleplug = async (m, { reply, text, prefix, command }) => {
    if (!text) return reply(
        `🌍 *Population Lookup*\n\n` +
        `Usage: *${prefix}${command} <country name>*\n\n` +
        `Example: *${prefix}${command} Kenya*`
    );

    try {
        const { data } = await axios.get(
            `https://restcountries.com/v3.1/name/${encodeURIComponent(text)}?fullText=true`,
            { timeout: 10000 }
        );
        const c = data[0];

        const name       = c.name.common;
        const official   = c.name.official;
        const population = c.population.toLocaleString('en-US');
        const region     = c.region + (c.subregion ? ` — ${c.subregion}` : '');
        const capital    = (c.capital || []).join(', ') || 'N/A';
        const flag       = c.flag || '🌍';
        const density    = c.area ? `${(c.population / c.area).toFixed(1)} /km²` : 'N/A';

        reply(
            `${flag} *${name}*\n` +
            `╭─────────────────────\n` +
            `┃ 📛 *Official:* ${official}\n` +
            `┃ 🏙️ *Capital:* ${capital}\n` +
            `┃ 🌍 *Region:* ${region}\n` +
            `┃ 👥 *Population:* ${population}\n` +
            `┃ 📐 *Density:* ${density}\n` +
            `╰─────────────────────\n` +
            `> 🤖 ZYNEX-MD`
        );
    } catch (e) {
        const msg = e.response?.status === 404
            ? `❌ Country *"${text}"* not found. Please check the spelling.`
            : `❌ Could not fetch data: ${e.message}`;
        reply(msg);
    }
};

eagleplug.command     = ['population', 'pop'];
eagleplug.tags        = ['tools'];
eagleplug.help        = ['population <country> — get country population info'];
eagleplug.description = 'Country population lookup';
eagleplug.emoji       = '👥';

module.exports = eagleplug;
