global._numGames = global._numGames || {}

let eagleplug = async (m, { reply, sendBtn, text, command, from, sender, prefix, pushname }) => {

    if (command === 'stopgame') {
        const game = global._numGames[from]
        if (!game) return reply('❌ No active game in this chat.')
        const num = game.number
        delete global._numGames[from]
        return reply(`🛑 *Game stopped!* The number was *${num}*.`)
    }

    if (command === 'guess') {
        const game = global._numGames[from]
        if (!game) return reply(`❌ No active game! Start one with _${prefix}numguess_`)
        const guess = parseInt(text?.trim())
        if (isNaN(guess) || guess < 1 || guess > 100) return reply('❌ Guess a number between 1 and 100.')
        game.tries++

        if (guess === game.number) {
            delete global._numGames[from]
            return sendBtn(
                '🎯 Correct!',
                `╭──〘 *🎉 Correct!* 〙──╮\n┃ 🏆 *${pushname || 'You'}* guessed it!\n┃ 🔢 *Number:* ${game.number}\n┃ 🎯 *Tries:* ${game.tries}\n╰──────────────────────────────╯`,
                [
                    { id: `${prefix}numguess`, text: '🎮 Play Again' },
                    { id: `${prefix}rps`, text: '🎮 Try RPS' },
                ],
                `${prefix}numguess to start`
            )
        }

        const hint = guess < game.number ? '📈 Too low — guess higher!' : '📉 Too high — guess lower!'
        return sendBtn(
            '🔢 Number Guess',
            `╭──〘 *🔢 Number Guess* 〙──╮\n┃ Your guess: *${guess}*\n┃ ${hint}\n┃ Tries: *${game.tries}*\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}stopgame`, text: '🛑 Give Up' },
            ],
            `${prefix}guess <number>`
        )
    }

    // Start a new game
    if (global._numGames[from]) return reply(`❌ A game is already running!\n\nGuess: _${prefix}guess <number>_\nStop: _${prefix}stopgame_`)

    const number = Math.floor(Math.random() * 100) + 1
    global._numGames[from] = { number, tries: 0, starter: sender, started: Date.now() }

    // Auto-expire after 10 minutes
    setTimeout(() => { delete global._numGames[from] }, 10 * 60 * 1000)

    return sendBtn(
        '🔢 Number Guess',
        `╭──〘 *🔢 Number Guess Game* 〙──╮\n┃ I picked a number between *1 and 100*!\n┃ Type: _${prefix}guess <number>_ to play\n┃ Type: _${prefix}stopgame_ to quit\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}guess 50`, text: '🎯 Guess 50' },
            { id: `${prefix}stopgame`, text: '🛑 Stop Game' },
        ],
        `${prefix}guess <1-100>`
    )
}

eagleplug.command = ['numguess', 'guess', 'stopgame']
eagleplug.tags = ['game']
eagleplug.help = ['numguess', 'guess 42', 'stopgame']

module.exports = eagleplug
