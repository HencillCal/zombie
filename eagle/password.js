const crypto = require('crypto')

const SETS = {
    upper:   'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lower:   'abcdefghijklmnopqrstuvwxyz',
    digits:  '0123456789',
    symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?',
}

function generatePassword(length = 16, useSymbols = true) {
    const pool = SETS.upper + SETS.lower + SETS.digits + (useSymbols ? SETS.symbols : '')
    let pass = ''
    // Guarantee at least one of each required character type
    pass += SETS.upper[crypto.randomInt(SETS.upper.length)]
    pass += SETS.lower[crypto.randomInt(SETS.lower.length)]
    pass += SETS.digits[crypto.randomInt(SETS.digits.length)]
    if (useSymbols) pass += SETS.symbols[crypto.randomInt(SETS.symbols.length)]
    for (let i = pass.length; i < length; i++) {
        pass += pool[crypto.randomInt(pool.length)]
    }
    // Shuffle
    return pass.split('').sort(() => crypto.randomInt(3) - 1).join('')
}

function entropy(length, poolSize) {
    return Math.floor(length * Math.log2(poolSize))
}

function strength(bits) {
    if (bits < 40) return '🔴 Very Weak'
    if (bits < 60) return '🟠 Weak'
    if (bits < 80) return '🟡 Moderate'
    if (bits < 100) return '🟢 Strong'
    return '💚 Very Strong'
}

let eagleplug = async (m, { reply, text, prefix, command }) => {
    const args = text?.trim().split(/\s+/) || []
    let length = parseInt(args[0]) || 16
    const noSymbols = args.includes('--no-symbols') || args.includes('simple')

    if (length < 6) length = 6
    if (length > 64) length = 64

    const pass = generatePassword(length, !noSymbols)
    const poolSize = SETS.upper.length + SETS.lower.length + SETS.digits.length + (!noSymbols ? SETS.symbols.length : 0)
    const bits = entropy(length, poolSize)

    const msg =
        `🔐 *Password Generator*\n\n` +
        `🔑 \`${pass}\`\n\n` +
        `📊 *Length:* ${length} chars\n` +
        `🧮 *Entropy:* ~${bits} bits\n` +
        `💪 *Strength:* ${strength(bits)}\n\n` +
        `_⚠️ Never share this with anyone. Delete this message after saving._\n\n` +
        `_Tip: ${prefix}${command} 20 — for 20 chars_\n` +
        `_${prefix}${command} 12 simple — no symbols_`

    reply(msg)
}

eagleplug.command = ['password', 'passgen', 'genpass']
eagleplug.tags = ['tools']
eagleplug.help = ['password <length>', 'password 20 simple']

module.exports = eagleplug
