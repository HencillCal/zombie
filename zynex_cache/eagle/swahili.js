const axios = require('axios')

let eagleplug = async (m, { conn, text, reply, prefix, command, quoted }) => {
    let query = ''
    let fromLang = ''
    let toLang = ''

    if (command === 'swtoen' || command === 'stoeng' || command === 'kiswahili') {
        fromLang = 'sw'
        toLang = 'en'
    } else if (command === 'entosw' || command === 'engtos' || command === 'english') {
        fromLang = 'en'
        toLang = 'sw'
    }

    if (m.quoted && m.quoted.text) {
        query = m.quoted.text
    } else if (text) {
        query = text
    }

    if (!query) return reply(`🌍 *Swahili ↔ English Translator*\n\n${command === 'swtoen' || command === 'stoeng' || command === 'kiswahili' ? '🇰🇪 Kiswahili ➜ 🇬🇧 English' : '🇬🇧 English ➜ 🇰🇪 Kiswahili'}\n\n📝 Usage:\n• ${prefix + command} <text>\n• Reply to a message with ${prefix + command}`)

    try {
        let url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(query)}&langpair=${fromLang}|${toLang}`
        let res = await axios.get(url, { timeout: 15000 })

        if (res.data && res.data.responseData) {
            let translated = res.data.responseData.translatedText
            let match = res.data.responseData.match || 0

            let fromFlag = fromLang === 'sw' ? '🇰🇪' : '🇬🇧'
            let toFlag = toLang === 'sw' ? '🇰🇪' : '🇬🇧'
            let fromName = fromLang === 'sw' ? 'Kiswahili' : 'English'
            let toName = toLang === 'sw' ? 'Kiswahili' : 'English'

            let msg = `🌍 *TRANSLATOR*\n━━━━━━━━━━━━━━━━━━━━━\n\n`
            msg += `${fromFlag} *${fromName}:*\n${query}\n\n`
            msg += `${toFlag} *${toName}:*\n${translated}\n\n`
            msg += `🎯 *Accuracy:* ${(match * 100).toFixed(1)}%\n`
            msg += `\n━━━━━━━━━━━━━━━━━━━━━`

            reply(msg)
        } else {
            reply('❌ Translation failed. Please try again.')
        }
    } catch (err) {
        reply('❌ Failed to translate: ' + err.message)
    }
}

eagleplug.command = ['swtoen', 'stoeng', 'kiswahili', 'entosw', 'engtos', 'english']
eagleplug.tags = ['tools']
eagleplug.help = ['swtoen <text>', 'entosw <text>']

module.exports = eagleplug
