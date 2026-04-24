const axios = require('axios')

let eagleplug = async (m, { reply, sendBtn, text, prefix }) => {
    const raw = text?.trim()
    let num = raw ? parseInt(raw) : Math.floor(Math.random() * 1000)

    if (raw && isNaN(num)) return reply(`❌ Please give a valid number. Example: _${prefix}numfact 42_`)

    try {
        const [mathRes, triviaRes, yearRes] = await Promise.allSettled([
            axios.get(`http://numbersapi.com/${num}/math`, { timeout: 6000, responseType: 'text' }),
            axios.get(`http://numbersapi.com/${num}/trivia`, { timeout: 6000, responseType: 'text' }),
            axios.get(`http://numbersapi.com/${num}/year`, { timeout: 6000, responseType: 'text' }),
        ])

        const math = mathRes.status === 'fulfilled' ? mathRes.value.data : null
        const trivia = triviaRes.status === 'fulfilled' ? triviaRes.value.data : null
        const year = yearRes.status === 'fulfilled' ? yearRes.value.data : null

        const body =
            `╭──〘 *🔢 Number Facts: ${num}* 〙──╮\n` +
            (trivia ? `┃ 🎯 *Trivia:* ${trivia}\n┃\n` : '') +
            (math ? `┃ ➕ *Math:* ${math}\n┃\n` : '') +
            (year ? `┃ 📅 *Year ${num}:* ${year}\n` : '') +
            `╰──────────────────────────────╯`

        return sendBtn(`🔢 Number ${num}`, body, [
            { id: `${prefix}numfact`, text: '🎲 Random Number' },
            { id: `${prefix}numfact ${num + 1}`, text: `🔢 Try ${num + 1}` },
        ], `${prefix}numfact <number>`)

    } catch (e) {
        return reply(`❌ Couldn't fetch facts right now. Try: _${prefix}numfact 42_`)
    }
}

eagleplug.command = ['numfact', 'numberfact', 'nfact']
eagleplug.tags = ['tool']
eagleplug.help = ['numfact 42', 'numfact (random)']

module.exports = eagleplug
