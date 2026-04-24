const axios = require('axios')

const FALLBACK_COUNTRIES = [
    { name: 'Japan', capital: 'Tokyo', population: '125M', currency: 'Yen (¥)', region: 'Asia', flag: '🇯🇵', language: 'Japanese' },
    { name: 'Brazil', capital: 'Brasília', population: '215M', currency: 'Real (R$)', region: 'South America', flag: '🇧🇷', language: 'Portuguese' },
    { name: 'Kenya', capital: 'Nairobi', population: '54M', currency: 'Kenyan Shilling', region: 'Africa', flag: '🇰🇪', language: 'Swahili/English' },
    { name: 'Iceland', capital: 'Reykjavik', population: '370K', currency: 'Króna', region: 'Europe', flag: '🇮🇸', language: 'Icelandic' },
    { name: 'New Zealand', capital: 'Wellington', population: '5M', currency: 'NZ Dollar', region: 'Oceania', flag: '🇳🇿', language: 'English/Māori' },
    { name: 'Norway', capital: 'Oslo', population: '5.4M', currency: 'Krone', region: 'Europe', flag: '🇳🇴', language: 'Norwegian' },
    { name: 'Egypt', capital: 'Cairo', population: '104M', currency: 'Egyptian Pound', region: 'Africa', flag: '🇪🇬', language: 'Arabic' },
    { name: 'Thailand', capital: 'Bangkok', population: '70M', currency: 'Baht (฿)', region: 'Asia', flag: '🇹🇭', language: 'Thai' },
    { name: 'Colombia', capital: 'Bogotá', population: '51M', currency: 'Peso', region: 'South America', flag: '🇨🇴', language: 'Spanish' },
    { name: 'Finland', capital: 'Helsinki', population: '5.5M', currency: 'Euro (€)', region: 'Europe', flag: '🇫🇮', language: 'Finnish/Swedish' },
]

let eagleplug = async (m, { sendBtn, prefix }) => {
    let country = null

    try {
        const res = await axios.get('https://restcountries.com/v3.1/all?fields=name,capital,population,currencies,region,languages,flag,flags', { timeout: 8000 })
        const countries = res.data.filter(c => c.capital?.length && c.population > 100000)
        const c = countries[Math.floor(Math.random() * countries.length)]

        const name = c.name.common
        const capital = c.capital?.[0] || 'N/A'
        const population = c.population >= 1e9
            ? (c.population / 1e9).toFixed(1) + 'B'
            : c.population >= 1e6
                ? (c.population / 1e6).toFixed(1) + 'M'
                : (c.population / 1e3).toFixed(0) + 'K'
        const currency = Object.values(c.currencies || {})[0]
        const currStr = currency ? `${currency.name} (${currency.symbol || '?'})` : 'Unknown'
        const langs = Object.values(c.languages || {}).slice(0, 3).join(', ') || 'N/A'
        const flag = c.flag || '🏳️'
        const region = c.region || 'N/A'

        country = { name, capital, population, currency: currStr, region, flag, language: langs }
    } catch (_) {
        country = FALLBACK_COUNTRIES[Math.floor(Math.random() * FALLBACK_COUNTRIES.length)]
    }

    const body =
        `╭──〘 *🌍 Random Country* 〙──╮\n` +
        `┃ ${country.flag} *${country.name}*\n` +
        `┃\n` +
        `┃ 🏛 *Capital:* ${country.capital}\n` +
        `┃ 👥 *Population:* ${country.population}\n` +
        `┃ 💱 *Currency:* ${country.currency}\n` +
        `┃ 🌐 *Region:* ${country.region}\n` +
        `┃ 🗣 *Language:* ${country.language}\n` +
        `╰──────────────────────────────╯`

    return sendBtn(`${country.flag} ${country.name}`, body, [
        { id: `${prefix}randomcountry`, text: '🌍 Another Country' },
        { id: `${prefix}wtime ${country.capital}`, text: `🕐 Time in ${country.capital}` },
    ], `${prefix}randomcountry`)
}

eagleplug.command = ['randomcountry', 'rcountry', 'randcountry', 'countryguess']
eagleplug.tags = ['fun']
eagleplug.help = ['randomcountry', 'rcountry']

module.exports = eagleplug
