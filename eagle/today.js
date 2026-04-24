const axios = require('axios')

let eagleplug = async (m, { reply, sendBtn, prefix }) => {
    try {
        await reply('📅 Fetching history...')

        const now = new Date()
        const month = now.getMonth() + 1
        const day = now.getDate()

        const res = await axios.get(`http://history.muffinlabs.com/date/${month}/${day}`, { timeout: 12000 })
        const data = res.data?.data

        if (!data) throw new Error('No data returned')

        // Pick 3 random events
        const events = data.Events || []
        const births = data.Births || []
        const deaths = data.Deaths || []

        const pickRandom = (arr, n) => {
            const shuffled = [...arr].sort(() => Math.random() - 0.5)
            return shuffled.slice(0, n)
        }

        const pickedEvents = pickRandom(events, 3)
        const pickedBirths = pickRandom(births, 2)
        const pickedDeaths = pickRandom(deaths, 2)

        let msg = `📅 *On This Day — ${now.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}*\n\n`

        if (pickedEvents.length) {
            msg += `📜 *Events:*\n`
            pickedEvents.forEach(e => { msg += `• *${e.year}* — ${e.text}\n` })
            msg += '\n'
        }

        if (pickedBirths.length) {
            msg += `🎂 *Born Today:*\n`
            pickedBirths.forEach(b => { msg += `• *${b.year}* — ${b.text}\n` })
            msg += '\n'
        }

        if (pickedDeaths.length) {
            msg += `🕯️ *Passed Away:*\n`
            pickedDeaths.forEach(d => { msg += `• *${d.year}* — ${d.text}\n` })
        }

        return sendBtn(
            '📅 On This Day',
            msg.trim(),
            [
                { id: `${prefix}today`, text: '🔄 More Events' },
                { id: `${prefix}horoscope`, text: '🔮 Daily Horoscope' },
                { id: `${prefix}fact`, text: '🧠 Random Fact' },
            ],
            `${prefix}today | ${prefix}onthisday`
        )
    } catch (e) {
        reply(`❌ Could not fetch history: ${e.message}`)
    }
}

eagleplug.command = ['today', 'onthisday', 'history']
eagleplug.tags = ['fun']
eagleplug.help = ['today']

module.exports = eagleplug
