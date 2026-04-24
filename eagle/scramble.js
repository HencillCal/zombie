global._scrambleGames = global._scrambleGames || {}

const WORDS = [
    'elephant','giraffe','umbrella','butterfly','computer','keyboard','mountain','astronaut',
    'diamond','volcano','chocolate','adventure','satellite','knowledge','flamingo','champion',
    'universe','dolphin','calendar','discover','harmony','language','medicine','navigate',
    'obstacle','paradise','question','remember','schedule','together','umbrella','vacation',
    'waterfall','excellent','fantastic','grateful','hospital','innocent','jealousy','kingdom',
    'laughing','musician','notebook','ordinary','powerful','question','romantic','sunshine',
    'tropical','ultimate','valuable','wireless','champion','dazzling','energize','festival',
    'generate','happened','inspired','jubilant','keyboard','learning','midnight','notebook',
    'optimize','platinum','quantity','resident','surprise','thousand','ultimate','velocity',
    'wildlife','xyphone','yesterday','zeppelin',
]

const scramble = word => word.split('').sort(() => Math.random() - 0.5).join('')

let eagleplug = async (m, { reply, sendBtn, text, command, from, prefix, pushname }) => {

    if (command === 'stopscramble') {
        const game = global._scrambleGames[from]
        if (!game) return reply('❌ No active scramble game here.')
        const word = game.word
        delete global._scrambleGames[from]
        return reply(`🛑 *Scramble stopped!* The word was *${word.toUpperCase()}*.`)
    }

    if (command === 'guessword') {
        const game = global._scrambleGames[from]
        if (!game) return reply(`❌ No active scramble! Start one with _${prefix}scramble_`)
        game.tries++
        const answer = text?.trim().toLowerCase()

        if (answer === game.word) {
            delete global._scrambleGames[from]
            return sendBtn(
                '🎉 Correct!',
                `╭──〘 *🎉 Word Unscrambled!* 〙──╮\n┃ 🏆 *${pushname || 'You'}* got it!\n┃ 🔤 *Word:* ${game.word.toUpperCase()}\n┃ 🎯 *Tries:* ${game.tries}\n╰──────────────────────────────╯`,
                [
                    { id: `${prefix}scramble`, text: '🔤 New Word' },
                    { id: `${prefix}riddle`, text: '🧠 Try a Riddle' },
                ],
                `${prefix}scramble to play again`
            )
        }
        return sendBtn(
            '❌ Wrong!',
            `╭──〘 *❌ Not quite!* 〙──╮\n┃ Scrambled: *${game.scrambled.toUpperCase()}*\n┃ Your guess: *${answer?.toUpperCase() || '?'}*\n┃ Tries: *${game.tries}*\n┃ _Keep guessing!_\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}stopscramble`, text: '🛑 Give Up' },
            ],
            `${prefix}guessword <answer>`
        )
    }

    if (global._scrambleGames[from]) return reply(`❌ A scramble is already running!\n\nGuess: _${prefix}guessword <word>_\nStop: _${prefix}stopscramble_`)

    const word = WORDS[Math.floor(Math.random() * WORDS.length)]
    let scrambled = scramble(word)
    while (scrambled === word) scrambled = scramble(word)

    global._scrambleGames[from] = { word, scrambled, tries: 0, started: Date.now() }
    setTimeout(() => { delete global._scrambleGames[from] }, 10 * 60 * 1000)

    return sendBtn(
        '🔤 Word Scramble',
        `╭──〘 *🔤 Word Scramble* 〙──╮\n┃ Unscramble this word:\n┃\n┃ 🔀 *${scrambled.toUpperCase()}*\n┃\n┃ Type: _${prefix}guessword <answer>_\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}stopscramble`, text: '🛑 Give Up' },
            { id: `${prefix}scramble`, text: '🔀 New Word' },
        ],
        `${prefix}guessword <your answer>`
    )
}

eagleplug.command = ['scramble', 'guessword', 'stopscramble']
eagleplug.tags = ['game']
eagleplug.help = ['scramble', 'guessword <answer>', 'stopscramble']

module.exports = eagleplug
