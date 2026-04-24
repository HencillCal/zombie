const axios = require('axios')

let eagleplug = async (m, { reply, sendBtn, text, prefix }) => {
    if (!text) return sendBtn(
        '📖 Dictionary',
        `╭──〘 *📖 Dictionary* 〙──╮\n┃ Look up any English word!\n┃\n┃ Usage: _${prefix}define <word>_\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}define serendipity`, text: '🔤 Serendipity' },
            { id: `${prefix}define ephemeral`, text: '🔤 Ephemeral' },
            { id: `${prefix}wotd`, text: '📖 Word of the Day' },
        ],
        `${prefix}define <word>`
    )

    const word = text.trim().toLowerCase().split(' ')[0]
    try {
        const res = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`, { timeout: 8000 })
        const data = res.data[0]
        const phonetic = data.phonetic || data.phonetics?.find(p => p.text)?.text || ''

        let body = `╭──〘 *📖 ${data.word.toUpperCase()}* 〙──╮\n`
        if (phonetic) body += `┃ 🔊 *Phonetic:* ${phonetic}\n`
        body += `┃\n`

        let count = 0
        for (const meaning of data.meanings.slice(0, 3)) {
            body += `┃ 📝 *${meaning.partOfSpeech}*\n`
            for (const def of meaning.definitions.slice(0, 2)) {
                body += `┃  • ${def.definition}\n`
                if (def.example) body += `┃    _"${def.example}"_\n`
                count++
                if (count >= 4) break
            }
            body += `┃\n`
            if (count >= 4) break
        }

        const syns = data.meanings.flatMap(m => m.synonyms || []).slice(0, 5)
        const ants = data.meanings.flatMap(m => m.antonyms || []).slice(0, 3)
        if (syns.length) body += `┃ ✅ *Synonyms:* ${syns.join(', ')}\n`
        if (ants.length) body += `┃ ❌ *Antonyms:* ${ants.join(', ')}\n`
        body += `╰──────────────────────────────╯`

        return sendBtn(`📖 ${data.word}`, body, [
            { id: `${prefix}define ${syns[0] || 'word'}`, text: syns[0] ? `🔤 ${syns[0]}` : '📖 Another Word' },
            { id: `${prefix}wotd`, text: '📖 Word of the Day' },
        ], `${prefix}define <word>`)

    } catch (e) {
        if (e.response?.status === 404) return reply(`❌ Word *"${word}"* not found. Check the spelling!`)
        return reply(`❌ Couldn't reach dictionary right now. Try again later.`)
    }
}

eagleplug.command = ['define', 'dict', 'meaning', 'dictionary']
eagleplug.tags = ['tool']
eagleplug.help = ['define serendipity', 'dict ephemeral', 'meaning happy']

module.exports = eagleplug
