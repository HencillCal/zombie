const CITY_TZ = {
    'nairobi': 'Africa/Nairobi', 'kenya': 'Africa/Nairobi',
    'london': 'Europe/London', 'uk': 'Europe/London', 'england': 'Europe/London',
    'new york': 'America/New_York', 'newyork': 'America/New_York', 'new york city': 'America/New_York', 'nyc': 'America/New_York', 'usa': 'America/New_York',
    'los angeles': 'America/Los_Angeles', 'la': 'America/Los_Angeles', 'california': 'America/Los_Angeles',
    'chicago': 'America/Chicago',
    'toronto': 'America/Toronto', 'canada': 'America/Toronto',
    'paris': 'Europe/Paris', 'france': 'Europe/Paris',
    'berlin': 'Europe/Berlin', 'germany': 'Europe/Berlin',
    'dubai': 'Asia/Dubai', 'uae': 'Asia/Dubai',
    'riyadh': 'Asia/Riyadh', 'saudi': 'Asia/Riyadh', 'saudi arabia': 'Asia/Riyadh',
    'moscow': 'Europe/Moscow', 'russia': 'Europe/Moscow',
    'beijing': 'Asia/Shanghai', 'shanghai': 'Asia/Shanghai', 'china': 'Asia/Shanghai',
    'tokyo': 'Asia/Tokyo', 'japan': 'Asia/Tokyo',
    'seoul': 'Asia/Seoul', 'korea': 'Asia/Seoul', 'south korea': 'Asia/Seoul',
    'singapore': 'Asia/Singapore',
    'mumbai': 'Asia/Kolkata', 'india': 'Asia/Kolkata', 'delhi': 'Asia/Kolkata',
    'karachi': 'Asia/Karachi', 'pakistan': 'Asia/Karachi',
    'dhaka': 'Asia/Dhaka', 'bangladesh': 'Asia/Dhaka',
    'colombo': 'Asia/Colombo', 'sri lanka': 'Asia/Colombo',
    'bangkok': 'Asia/Bangkok', 'thailand': 'Asia/Bangkok',
    'jakarta': 'Asia/Jakarta', 'indonesia': 'Asia/Jakarta',
    'sydney': 'Australia/Sydney', 'australia': 'Australia/Sydney',
    'auckland': 'Pacific/Auckland', 'new zealand': 'Pacific/Auckland',
    'johannesburg': 'Africa/Johannesburg', 'south africa': 'Africa/Johannesburg',
    'cairo': 'Africa/Cairo', 'egypt': 'Africa/Cairo',
    'lagos': 'Africa/Lagos', 'nigeria': 'Africa/Lagos',
    'accra': 'Africa/Accra', 'ghana': 'Africa/Accra',
    'addis ababa': 'Africa/Addis_Ababa', 'ethiopia': 'Africa/Addis_Ababa',
    'kampala': 'Africa/Kampala', 'uganda': 'Africa/Kampala',
    'dar es salaam': 'Africa/Dar_es_Salaam', 'tanzania': 'Africa/Dar_es_Salaam',
    'kigali': 'Africa/Kigali', 'rwanda': 'Africa/Kigali',
    'amsterdam': 'Europe/Amsterdam', 'netherlands': 'Europe/Amsterdam',
    'rome': 'Europe/Rome', 'italy': 'Europe/Rome',
    'madrid': 'Europe/Madrid', 'spain': 'Europe/Madrid',
    'lisbon': 'Europe/Lisbon', 'portugal': 'Europe/Lisbon',
    'athens': 'Europe/Athens', 'greece': 'Europe/Athens',
    'istanbul': 'Europe/Istanbul', 'turkey': 'Europe/Istanbul',
    'mexico city': 'America/Mexico_City', 'mexico': 'America/Mexico_City',
    'sao paulo': 'America/Sao_Paulo', 'brazil': 'America/Sao_Paulo',
    'buenos aires': 'America/Argentina/Buenos_Aires', 'argentina': 'America/Argentina/Buenos_Aires',
}

let eagleplug = async (m, { reply, sendBtn, text, prefix }) => {
    if (!text) return sendBtn(
        '🌐 World Clock',
        `╭──〘 *🌐 World Clock* 〙──╮\n┃ Get the current time in any city!\n┃\n┃ Usage: _${prefix}wtime <city>_\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}wtime London`, text: '🇬🇧 London' },
            { id: `${prefix}wtime Dubai`, text: '🇦🇪 Dubai' },
            { id: `${prefix}wtime New York`, text: '🇺🇸 New York' },
            { id: `${prefix}wtime Nairobi`, text: '🇰🇪 Nairobi' },
            { id: `${prefix}wtime Tokyo`, text: '🇯🇵 Tokyo' },
        ],
        `${prefix}wtime <city name>`
    )

    const query = text.trim().toLowerCase()
    const tz = CITY_TZ[query]

    if (!tz) return sendBtn(
        '🌐 City Not Found',
        `╭──〘 *🌐 City Not Found* 〙──╮\n┃ ❌ *"${text}"* not in database\n┃ Try popular cities below:\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}wtime London`, text: '🇬🇧 London' },
            { id: `${prefix}wtime Dubai`, text: '🇦🇪 Dubai' },
            { id: `${prefix}wtime Tokyo`, text: '🇯🇵 Tokyo' },
            { id: `${prefix}wtime Sydney`, text: '🇦🇺 Sydney' },
        ],
        `${prefix}wtime <city>`
    )

    const now = new Date()
    const timeStr = now.toLocaleString('en-US', {
        timeZone: tz,
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
    })

    const hour = parseInt(now.toLocaleString('en-US', { timeZone: tz, hour: 'numeric', hour12: false }))
    const timeEmoji = hour >= 6 && hour < 12 ? '🌅' : hour >= 12 && hour < 18 ? '☀️' : hour >= 18 && hour < 22 ? '🌆' : '🌙'

    const localTz = tz.replace('_', ' ').split('/').pop()
    const body =
        `╭──〘 *🌐 ${text.trim()} Time* 〙──╮\n` +
        `┃ ${timeEmoji} *${timeStr}*\n` +
        `┃ 🕐 *Timezone:* ${tz}\n` +
        `╰──────────────────────────────╯`

    return sendBtn(`🌐 ${text.trim()} Clock`, body, [
        { id: `${prefix}wtime London`, text: '🇬🇧 London' },
        { id: `${prefix}wtime Dubai`, text: '🇦🇪 Dubai' },
        { id: `${prefix}wtime Tokyo`, text: '🇯🇵 Tokyo' },
        { id: `${prefix}wtime New York`, text: '🇺🇸 New York' },
    ], `${prefix}wtime <city>`)
}

eagleplug.command = ['worldclock', 'wtime', 'timezone', 'clocktime']
eagleplug.tags = ['tool']
eagleplug.help = ['wtime London', 'wtime Nairobi', 'worldclock Tokyo']

module.exports = eagleplug
