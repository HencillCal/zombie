const CHOICES = { rock: '🪨', paper: '📄', scissors: '✂️' }
const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' }

let eagleplug = async (m, { reply, sendBtn, text, prefix, pushname }) => {
    if (!text) return sendBtn(
        '🎮 Rock Paper Scissors',
        `╭──〘 *🎮 Rock Paper Scissors* 〙──╮\n┃ Pick your move — bot will counter!\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}rps rock`, text: '🪨 Rock' },
            { id: `${prefix}rps paper`, text: '📄 Paper' },
            { id: `${prefix}rps scissors`, text: '✂️ Scissors' },
        ],
        `${prefix}rps <rock/paper/scissors>`
    )

    const player = text.trim().toLowerCase()
    if (!CHOICES[player]) return sendBtn(
        '🎮 Rock Paper Scissors',
        `╭──〘 *🎮 RPS* 〙──╮\n┃ ❌ Invalid choice: *${text}*\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}rps rock`, text: '🪨 Rock' },
            { id: `${prefix}rps paper`, text: '📄 Paper' },
            { id: `${prefix}rps scissors`, text: '✂️ Scissors' },
        ],
        `Choose one of the buttons above`
    )

    const botChoice = Object.keys(CHOICES)[Math.floor(Math.random() * 3)]
    let result, streak = ''
    if (player === botChoice) result = '🤝 *Draw! — Try again*'
    else if (BEATS[player] === botChoice) result = `🏆 *You Win!* — ${CHOICES[player]} beats ${CHOICES[botChoice]}`
    else result = `💀 *Bot Wins!* — ${CHOICES[botChoice]} beats ${CHOICES[player]}`

    const body =
        `╭──〘 *🎮 Rock Paper Scissors* 〙──╮\n` +
        `┃ 👤 *${pushname || 'You'}:* ${CHOICES[player]} ${player}\n` +
        `┃ 🤖 *Bot:* ${CHOICES[botChoice]} ${botChoice}\n` +
        `┃\n` +
        `┃ ${result}\n` +
        `╰──────────────────────────────╯`

    return sendBtn('🎮 RPS Result', body, [
        { id: `${prefix}rps rock`, text: '🪨 Rock' },
        { id: `${prefix}rps paper`, text: '📄 Paper' },
        { id: `${prefix}rps scissors`, text: '✂️ Scissors' },
    ], `${prefix}rps <rock/paper/scissors>`)
}

eagleplug.command = ['rps', 'rockpaperscissors']
eagleplug.tags = ['game']
eagleplug.help = ['rps', 'rps rock', 'rps paper', 'rps scissors']

module.exports = eagleplug
