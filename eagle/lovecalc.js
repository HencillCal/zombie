const calcScore = (a, b) => {
    const combined = (a + b).toUpperCase()
    let score = 0
    for (let i = 0; i < combined.length; i++) {
        score = (score * 31 + combined.charCodeAt(i)) % 101
    }
    // Ensure score is at least 10 and at most 99 for fun
    score = Math.max(10, Math.min(99, Math.abs(score)))
    return score
}

const getEmoji = (score) => {
    if (score >= 90) return { emoji: '💖', label: 'Perfect Match!', desc: 'You two are soulmates — an incredible connection!' }
    if (score >= 75) return { emoji: '💕', label: 'Great Chemistry!', desc: 'Strong compatibility — this could be something special!' }
    if (score >= 60) return { emoji: '💛', label: 'Good Vibes!', desc: 'You get along well. Put in some effort and it flourishes!' }
    if (score >= 45) return { emoji: '🧡', label: 'Some Sparks!', desc: 'There\'s potential here — keep exploring!' }
    if (score >= 30) return { emoji: '💙', label: 'Friends For Now', desc: 'More friend energy than romance — but who knows!' }
    return { emoji: '🤍', label: 'Not There Yet', desc: 'Opposites can attract — but this might need some work!' }
}

let eagleplug = async (m, { reply, sendBtn, text, prefix }) => {
    if (!text) return sendBtn(
        '💕 Love Calculator',
        `╭──〘 *💕 Love Calculator* 〙──╮\n┃ Check compatibility between two names!\n┃\n┃ Usage: _${prefix}love Name1 & Name2_\n┃ or: _${prefix}love Name1 Name2_\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}love Romeo & Juliet`, text: '💕 Romeo & Juliet' },
            { id: `${prefix}love Tom & Jerry`, text: '💛 Tom & Jerry' },
        ],
        `${prefix}love Name1 & Name2`
    )

    let [name1, name2] = text.includes('&')
        ? text.split('&').map(n => n.trim())
        : text.trim().split(/\s+/)

    if (!name1 || !name2) return reply(`❌ Please give two names!\n\nExample: _${prefix}love Romeo & Juliet_`)

    const score = calcScore(name1, name2)
    const { emoji, label, desc } = getEmoji(score)
    const barFilled = Math.round(score / 10)
    const bar = '❤️'.repeat(barFilled) + '🤍'.repeat(10 - barFilled)

    const body =
        `╭──〘 *💕 Love Calculator* 〙──╮\n` +
        `┃ 👤 *${name1}* + *${name2}*\n` +
        `┃\n` +
        `┃ ${emoji} *${score}% — ${label}*\n` +
        `┃ ${bar}\n` +
        `┃\n` +
        `┃ _${desc}_\n` +
        `╰──────────────────────────────╯`

    return sendBtn(`${emoji} Love Calc`, body, [
        { id: `${prefix}love ${name2} & ${name1}`, text: '🔄 Swap Names' },
        { id: `${prefix}love`, text: '💕 Try New Names' },
    ], `${prefix}love Name1 & Name2`)
}

eagleplug.command = ['lovecalc', 'lovecheck', 'lc']
eagleplug.tags = ['fun']
eagleplug.help = ['lovecalc Romeo & Juliet', 'lovecheck Tom & Jerry']

module.exports = eagleplug
