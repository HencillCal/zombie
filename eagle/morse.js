const MORSE = {
    'A':'.-','B':'-...','C':'-.-.','D':'-..','E':'.','F':'..-.','G':'--.','H':'....','I':'..','J':'.---',
    'K':'-.-','L':'.-..','M':'--','N':'-.','O':'---','P':'.--.','Q':'--.-','R':'.-.','S':'...','T':'-',
    'U':'..-','V':'...-','W':'.--','X':'-..-','Y':'-.--','Z':'--..',
    '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.',
    '.':'.-.-.-',',':'--..--','?':'..--..','!':'-.-.--','/':'-..-.','@':'.--.-.','&':'.-...',
    ':':'---...','=':'-...-','+':'.-.-.','_':'..--.-','-':'-....-'
}
const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]))

const encode = text =>
    text.toUpperCase().split('').map(c => c === ' ' ? '/' : (MORSE[c] || '?')).join(' ')

const decode = morse =>
    morse.trim().split(' / ').map(word =>
        word.split(' ').map(code => MORSE_REV[code] || '?').join('')
    ).join(' ')

let eagleplug = async (m, { reply, sendBtn, text, command, prefix }) => {
    if (!text) return sendBtn(
        '📡 Morse Code',
        `╭──〘 *📡 Morse Code* 〙──╮\n┃ Encode or decode morse code.\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}morse hello world`, text: '📡 Encode Example' },
            { id: `${prefix}unmorse .... . .-.. .-.. ---`, text: '🔊 Decode Example' },
        ],
        `${prefix}morse <text> | ${prefix}unmorse <morse>`
    )

    if (command === 'morse' || command === 'morseencode') {
        const result = encode(text)
        const body =
            `╭──〘 *📡 Morse Encode* 〙──╮\n` +
            `┃ 📝 *Input:* ${text}\n` +
            `┃\n` +
            `┃ 📻 *Morse:*\n` +
            `┃ \`${result}\`\n` +
            `╰──────────────────────────────╯`
        return sendBtn(
            '📡 Morse Encode',
            body,
            [
                { id: `${prefix}unmorse ${result}`, text: '🔄 Decode It Back' },
                { id: `${prefix}morse`, text: '📡 Morse Help' },
                { id: `${prefix}binary ${text}`, text: '💻 Binary Instead' },
            ],
            `${prefix}morse <text>`
        )
    } else {
        const result = decode(text)
        const body =
            `╭──〘 *📡 Morse Decode* 〙──╮\n` +
            `┃ 📻 *Morse:* ${text}\n` +
            `┃\n` +
            `┃ 📝 *Decoded:* ${result}\n` +
            `╰──────────────────────────────╯`
        return sendBtn(
            '📡 Morse Decode',
            body,
            [
                { id: `${prefix}morse ${result}`, text: '🔄 Encode It Back' },
                { id: `${prefix}morse`, text: '📡 Morse Help' },
            ],
            `${prefix}unmorse <morse code>`
        )
    }
}

eagleplug.command = ['morse', 'morseencode', 'unmorse', 'morsedecode']
eagleplug.tags = ['tools']
eagleplug.help = ['morse <text>', 'unmorse <morse code>']

module.exports = eagleplug
