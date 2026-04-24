const axios = require('axios')

const WORD_LIST = [
    'ephemeral','serendipity','melancholy','luminous','ethereal','enigmatic','resilience',
    'wanderlust','solitude','tranquil','eloquent','benevolent','audacious','labyrinth',
    'nostalgia','diligence','euphoria','empathy','candor','perseverance','vivacious',
    'tenacious','ostentatious','perspicacious','loquacious','fortuitous','magnanimous',
    'ameliorate','pernicious','sycophant','obfuscate','ineffable','sanguine','quixotic',
    'zenith','aplomb','alacrity','equanimity','perspicacity','clandestine','ephemeral',
    'halcyon','indefatigable','mellifluous','nonchalant','obstreperous','pellucid',
    'recalcitrant','sagacious','taciturn','umbrage','vicarious','whimsical','zealous',
]

const getDailyWord = () => {
    const now = new Date()
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000)
    return WORD_LIST[dayOfYear % WORD_LIST.length]
}

let eagleplug = async (m, { sendBtn, reply, prefix }) => {
    const word = getDailyWord()

    let def = null
    let phonetic = ''
    let example = ''
    let partOfSpeech = ''
    let synonyms = []

    try {
        const res = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`, { timeout: 7000 })
        const data = res.data[0]
        phonetic = data.phonetic || data.phonetics?.find(p => p.text)?.text || ''
        const meaning = data.meanings?.[0]
        partOfSpeech = meaning?.partOfSpeech || ''
        def = meaning?.definitions?.[0]?.definition || ''
        example = meaning?.definitions?.[0]?.example || ''
        synonyms = meaning?.synonyms?.slice(0, 4) || []
    } catch (_) {}

    const today = new Date().toDateString()
    const body =
        `╭──〘 *📖 Word of the Day* 〙──╮\n` +
        `┃ 📅 *${today}*\n` +
        `┃\n` +
        `┃ 📝 *${word.toUpperCase()}*\n` +
        (phonetic ? `┃ 🔊 _${phonetic}_\n` : '') +
        (partOfSpeech ? `┃ 📌 *Type:* ${partOfSpeech}\n` : '') +
        `┃\n` +
        (def ? `┃ 📖 *Definition:*\n┃ ${def}\n` : `┃ A rare and beautiful word to add to your vocabulary.\n`) +
        (example ? `┃\n┃ 💬 *Example:*\n┃ _"${example}"_\n` : '') +
        (synonyms.length ? `┃\n┃ ✅ *Synonyms:* ${synonyms.join(', ')}\n` : '') +
        `╰──────────────────────────────╯`

    return sendBtn('📖 Word of the Day', body, [
        { id: `${prefix}define ${word}`, text: `🔍 Full Definition` },
        { id: `${prefix}define ${synonyms[0] || 'eloquent'}`, text: synonyms[0] ? `🔤 ${synonyms[0]}` : '🔤 Related Word' },
        { id: `${prefix}wotd`, text: '🔄 Refresh' },
    ], `${prefix}define <any word>`)
}

eagleplug.command = ['wotd', 'wordofday', 'wordoftheday']
eagleplug.tags = ['tool']
eagleplug.help = ['wotd', 'wordofday', 'wordoftheday']

module.exports = eagleplug
