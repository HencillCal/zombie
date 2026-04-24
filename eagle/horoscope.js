const axios = require('axios')

const SIGNS = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces']
const EMOJIS = { aries:'♈', taurus:'♉', gemini:'♊', cancer:'♋', leo:'♌', virgo:'♍', libra:'♎', scorpio:'♏', sagittarius:'♐', capricorn:'♑', aquarius:'♒', pisces:'♓' }

let eagleplug = async (m, { reply, text, prefix, command }) => {
    if (!text) return reply(
        `🔮 *Horoscope*\n\n` +
        `Usage: _${prefix}${command} <sign>_\n\n` +
        `Signs: ${SIGNS.map(s => EMOJIS[s] + ' ' + s).join(', ')}`
    )

    const sign = text.trim().toLowerCase()
    if (!SIGNS.includes(sign)) return reply(
        `❌ Unknown sign *${sign}*.\n\nValid signs:\n${SIGNS.map(s => `${EMOJIS[s]} ${s}`).join('\n')}`
    )

    try {
        await reply('🔮 Reading the stars...')

        const res = await axios.get(
            `https://horoscope-app-api.vercel.app/api/v1/get-horoscope/daily?sign=${sign}&day=today`,
            { timeout: 12000 }
        )
        const d = res.data?.data
        if (!d) throw new Error('No data returned')

        const msg =
            `${EMOJIS[sign]} *${sign.charAt(0).toUpperCase() + sign.slice(1)} Daily Horoscope*\n` +
            `📅 *Date:* ${d.date || 'Today'}\n\n` +
            `🔮 *Reading:*\n${d.horoscope_data}\n\n` +
            (d.compatibility ? `💞 *Compatibility:* ${d.compatibility}\n` : '') +
            (d.mood ? `😊 *Mood:* ${d.mood}\n` : '') +
            (d.color ? `🎨 *Lucky Color:* ${d.color}\n` : '') +
            (d.lucky_number ? `🍀 *Lucky Number:* ${d.lucky_number}\n` : '') +
            (d.lucky_time ? `⏰ *Lucky Time:* ${d.lucky_time}` : '')

        reply(msg)
    } catch (e) {
        reply(`❌ Could not fetch horoscope: ${e.message}`)
    }
}

eagleplug.command = ['horoscope', 'zodiac', 'star']
eagleplug.tags = ['fun']
eagleplug.help = ['horoscope <sign>']

module.exports = eagleplug
