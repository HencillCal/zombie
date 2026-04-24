const toBinary = text =>
    text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')

const fromBinary = bin => {
    try {
        return bin.trim().split(' ').map(b => String.fromCharCode(parseInt(b, 2))).join('')
    } catch {
        return '❌ Invalid binary'
    }
}

const toHex = text =>
    text.split('').map(c => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()).join(' ')

const fromHex = hex => {
    try {
        return hex.trim().split(' ').map(h => String.fromCharCode(parseInt(h, 16))).join('')
    } catch {
        return '❌ Invalid hex'
    }
}

let eagleplug = async (m, { reply, sendBtn, text, command, prefix }) => {
    if (!text) return sendBtn(
        '💻 Binary & Hex Converter',
        `╭──〘 *💻 Binary & Hex Converter* 〙──╮\n┃ Convert text to/from binary or hex.\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}binary hello`, text: '💻 Text → Binary' },
            { id: `${prefix}hex hello`, text: '🔣 Text → Hex' },
        ],
        `${prefix}binary <text> | ${prefix}hex <text>`
    )

    if (command === 'binary') {
        const result = toBinary(text)
        return sendBtn(
            '💻 Text → Binary',
            `╭──〘 *💻 Text → Binary* 〙──╮\n┃ 📝 *Input:* ${text}\n┃\n┃ 🔢 \`${result}\`\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}unbinary ${result}`, text: '🔄 Decode Back' },
                { id: `${prefix}hex ${text}`, text: '🔣 Convert to Hex' },
            ],
            `${prefix}binary <text>`
        )
    } else if (command === 'unbinary') {
        const result = fromBinary(text)
        return sendBtn(
            '💻 Binary → Text',
            `╭──〘 *💻 Binary → Text* 〙──╮\n┃ 🔢 *Binary:* ${text.length > 40 ? text.slice(0,40)+'...' : text}\n┃\n┃ 📝 *Decoded:* ${result}\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}binary ${result}`, text: '🔄 Encode Back' },
                { id: `${prefix}hex ${result}`, text: '🔣 Convert to Hex' },
            ],
            `${prefix}unbinary <binary>`
        )
    } else if (command === 'hex') {
        const result = toHex(text)
        return sendBtn(
            '🔣 Text → Hex',
            `╭──〘 *🔣 Text → Hex* 〙──╮\n┃ 📝 *Input:* ${text}\n┃\n┃ 🔣 \`${result}\`\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}unhex ${result}`, text: '🔄 Decode Back' },
                { id: `${prefix}binary ${text}`, text: '💻 Convert to Binary' },
            ],
            `${prefix}hex <text>`
        )
    } else if (command === 'unhex') {
        const result = fromHex(text)
        return sendBtn(
            '🔣 Hex → Text',
            `╭──〘 *🔣 Hex → Text* 〙──╮\n┃ 🔣 *Hex:* ${text.length > 40 ? text.slice(0,40)+'...' : text}\n┃\n┃ 📝 *Decoded:* ${result}\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}hex ${result}`, text: '🔄 Encode Back' },
                { id: `${prefix}binary ${result}`, text: '💻 Convert to Binary' },
            ],
            `${prefix}unhex <hex>`
        )
    }
}

eagleplug.command = ['binary', 'unbinary', 'hex', 'unhex']
eagleplug.tags = ['tools']
eagleplug.help = ['binary <text>', 'unbinary <binary>', 'hex <text>', 'unhex <hex>']

module.exports = eagleplug
