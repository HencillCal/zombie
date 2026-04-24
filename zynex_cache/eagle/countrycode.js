const axios = require('axios');

const BASE = 'https://restcountries.com/v3.1';

const fmt = (n) => n?.toLocaleString('en-US') || 'N/A';

const buildCallingCode = (idd) => {
    if (!idd?.root) return 'N/A';
    const suffixes = idd.suffixes || [''];
    return suffixes.map(s => idd.root + s).join(', ');
};

const buildCard = (c) => {
    const callingCode = buildCallingCode(c.idd);
    const currencies  = c.currencies
        ? Object.entries(c.currencies).map(([code, v]) => `${v.name} (${v.symbol || code})`).join(', ')
        : 'N/A';
    const languages   = c.languages
        ? Object.values(c.languages).join(', ')
        : 'N/A';
    const capital     = (c.capital || []).join(', ') || 'N/A';
    const timezones   = (c.timezones || []).slice(0, 3).join(', ') + (c.timezones?.length > 3 ? '…' : '');
    const borders     = (c.borders || []).slice(0, 8).join(', ') || 'None / Island';
    const tld         = (c.tld || []).join(', ') || 'N/A';

    return (
        `${c.flag || '🌍'} *${c.name?.common}*\n` +
        `╭─────────────────────\n` +
        `┃ 📛 *Official:* ${c.name?.official}\n` +
        `┃ 📞 *Calling Code:* ${callingCode}\n` +
        `┃ 🏳️ *ISO Code:* ${c.cca2} / ${c.cca3}\n` +
        `┃ 🏙️ *Capital:* ${capital}\n` +
        `┃ 🌍 *Region:* ${c.region} — ${c.subregion || 'N/A'}\n` +
        `┃ 👥 *Population:* ${fmt(c.population)}\n` +
        `┃ 📐 *Area:* ${fmt(c.area)} km²\n` +
        `┃ 💰 *Currency:* ${currencies}\n` +
        `┃ 🗣️ *Languages:* ${languages}\n` +
        `┃ 🌐 *TLD:* ${tld}\n` +
        `┃ ⏰ *Timezones:* ${timezones}\n` +
        `┃ 🗺️ *Borders:* ${borders}\n` +
        `╰─────────────────────\n` +
        `> 🤖 ZYNEX-MD`
    );
};

const fetchCountry = async (query) => {
    query = query.trim();

    // Numeric → reverse lookup by calling code
    if (/^\+?\d{1,4}$/.test(query)) {
        const code = query.replace('+', '');
        const { data: all } = await axios.get(
            `${BASE}/all?fields=name,idd,flag,cca2,cca3,capital,region,subregion,population,area,currencies,languages,tld,timezones,borders`,
            { timeout: 15000 }
        );
        const matches = all.filter(c => {
            const root = c.idd?.root?.replace('+', '') || '';
            const suffixes = c.idd?.suffixes || [''];
            return suffixes.some(s => (root + s) === code);
        });
        if (!matches.length) throw new Error(`No country found for calling code +${code}`);
        return matches;
    }

    // 2-letter ISO code
    if (/^[a-zA-Z]{2}$/.test(query)) {
        const { data } = await axios.get(`${BASE}/alpha/${query}?fields=name,idd,flag,cca2,cca3,capital,region,subregion,population,area,currencies,languages,tld,timezones,borders`, { timeout: 10000 });
        return Array.isArray(data) ? data : [data];
    }

    // 3-letter ISO code
    if (/^[a-zA-Z]{3}$/.test(query)) {
        const { data } = await axios.get(`${BASE}/alpha/${query}?fields=name,idd,flag,cca2,cca3,capital,region,subregion,population,area,currencies,languages,tld,timezones,borders`, { timeout: 10000 });
        return Array.isArray(data) ? data : [data];
    }

    // Name search
    const { data } = await axios.get(`${BASE}/name/${encodeURIComponent(query)}?fields=name,idd,flag,cca2,cca3,capital,region,subregion,population,area,currencies,languages,tld,timezones,borders`, { timeout: 10000 });
    return Array.isArray(data) ? data.slice(0, 3) : [data];
};

let eagleplug = async (m, { reply, text, prefix, command }) => {
    if (!text) return reply(
        `🌍 *Country Code Lookup*\n\n` +
        `Usage:\n` +
        `• *${prefix}${command} kenya* — search by name\n` +
        `• *${prefix}${command} ke* — search by ISO code\n` +
        `• *${prefix}${command} 254* — reverse lookup by calling code\n` +
        `• *${prefix}${command} +1* — lookup +1 (USA/Canada)\n\n` +
        `Examples:\n` +
        `_${prefix}${command} nigeria_\n` +
        `_${prefix}${command} ng_\n` +
        `_${prefix}${command} 234_`
    );

    try {
        const results = await fetchCountry(text);
        for (const country of results) {
            await reply(buildCard(country));
        }
    } catch (e) {
        const msg = e.response?.status === 404
            ? `❌ Country *"${text}"* not found.\n\nTry a different name, 2-letter ISO code (e.g. *ke*), or calling code (e.g. *254*).`
            : `❌ Lookup failed: ${e.message}`;
        reply(msg);
    }
};

eagleplug.command     = ['countrycode', 'country', 'callingcode', 'dialcode', 'countryinfo'];
eagleplug.tags        = ['tools'];
eagleplug.help        = ['countrycode <name|code|+number> — look up country calling code & info'];
eagleplug.description = 'Country calling code & info lookup';
eagleplug.emoji       = '🌍';

module.exports = eagleplug;
