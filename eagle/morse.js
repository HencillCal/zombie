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

let eagleplug = async (m, { reply, text, command, prefix }) => {
    if (!text) return reply(
        `📡 *Morse Code*\n\n` +
        `Encode: _${prefix}morse <text>_\n` +
        `Decode: _${prefix}unmorse <morse>_\n\n` +
        `Example:\n` +
        `_${prefix}morse hello world_\n` +
        `_${prefix}unmorse .... . .-.. .-.. --- / .-- --- .-. .-.. -.._`
    )

    if (command === 'morse' || command === 'morseencode') {
        const result = encode(text)
        reply(
            `📡 *Morse Encode*\n\n` +
            `📝 *Input:* ${text}\n\n` +
            `📻 *Morse:*\n\`${result}\``
        )
    } else {
        const result = decode(text)
        reply(
            `📡 *Morse Decode*\n\n` +
            `📻 *Morse:* ${text}\n\n` +
            `📝 *Decoded:* ${result}`
        )
    }
}

eagleplug.command = ['morse', 'morseencode', 'unmorse', 'morsedecode']
eagleplug.tags = ['tools']
eagleplug.help = ['morse <text>', 'unmorse <morse code>']

module.exports = eagleplug
