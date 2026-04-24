const axios = require('axios')

const SIGNS = ['aries','taurus','gemini','cancer','leo','virgo','libra','scorpio','sagittarius','capricorn','aquarius','pisces']
const EMOJIS = { aries:'♈', taurus:'♉', gemini:'♊', cancer:'♋', leo:'♌', virgo:'♍', libra:'♎', scorpio:'♏', sagittarius:'♐', capricorn:'♑', aquarius:'♒', pisces:'♓' }

let eagleplug = async (m, { reply, sendBtn, text, prefix, command }) => {
    if (!text) return sendBtn(
        '🔮 Daily Horoscope',
        `╭──〘 *🔮 Daily Horoscope* 〙──╮\n┃ Send your zodiac sign to get today's reading.\n╰──────────────────────────────╯\n\n` +
        `*Signs:* ${SIGNS.map(s => EMOJIS[s] + ' ' + s).join(', ')}`,
        [
            { id: `${prefix}horoscope aries`, text: '♈ Aries' },
            { id: `${prefix}horoscope leo`, text: '♌ Leo' },
            { id: `${prefix}horoscope scorpio`, text: '♏ Scorpio' },
        ],
        `Usage: ${prefix}horoscope <sign>`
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

        const body =
            `╭──〘 *${EMOJIS[sign]} ${sign.charAt(0).toUpperCase() + sign.slice(1)} Horoscope* 〙──╮\n` +
            `┃ 📅 *Date:* ${d.date || 'Today'}\n` +
            `┃\n` +
            `┃ 🔮 ${d.horoscope_data}\n` +
            (d.compatibility ? `┃ 💞 *Compatibility:* ${d.compatibility}\n` : '') +
            (d.mood ? `┃ 😊 *Mood:* ${d.mood}\n` : '') +
            (d.color ? `┃ 🎨 *Lucky Color:* ${d.color}\n` : '') +
            (d.lucky_number ? `┃ 🍀 *Lucky Number:* ${d.lucky_number}\n` : '') +
            (d.lucky_time ? `┃ ⏰ *Lucky Time:* ${d.lucky_time}\n` : '') +
            `╰──────────────────────────────╯`

        return sendBtn(
            `${EMOJIS[sign]} ${sign.charAt(0).toUpperCase() + sign.slice(1)} Horoscope`,
            body,
            [
                { id: `${prefix}horoscope ${sign}`, text: '🔄 Refresh' },
                { id: `${prefix}today`, text: '📅 This Day in History' },
                { id: `${prefix}horoscope`, text: '🔮 Other Signs' },
            ],
            `${prefix}horoscope <sign> | Daily readings`
        )
    } catch (e) {
        reply(`❌ Could not fetch horoscope: ${e.message}`)
    }
}

eagleplug.command = ['horoscope', 'zodiac', 'star']
eagleplug.tags = ['fun']
eagleplug.help = ['horoscope <sign>']

module.exports = eagleplug
