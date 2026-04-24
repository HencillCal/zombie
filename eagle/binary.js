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

let eagleplug = async (m, { reply, text, command, prefix }) => {
    if (!text) return reply(
        `💻 *Binary & Hex Converter*\n\n` +
        `_${prefix}binary <text>_ — text to binary\n` +
        `_${prefix}unbinary <binary>_ — binary to text\n` +
        `_${prefix}hex <text>_ — text to hex\n` +
        `_${prefix}unhex <hex>_ — hex to text`
    )

    if (command === 'binary') {
        reply(`💻 *Text → Binary*\n\n📝 *Input:* ${text}\n\n🔢 *Binary:*\n\`${toBinary(text)}\``)
    } else if (command === 'unbinary') {
        reply(`💻 *Binary → Text*\n\n🔢 *Binary:* ${text}\n\n📝 *Decoded:* ${fromBinary(text)}`)
    } else if (command === 'hex') {
        reply(`💻 *Text → Hex*\n\n📝 *Input:* ${text}\n\n🔣 *Hex:*\n\`${toHex(text)}\``)
    } else if (command === 'unhex') {
        reply(`💻 *Hex → Text*\n\n🔣 *Hex:* ${text}\n\n📝 *Decoded:* ${fromHex(text)}`)
    }
}

eagleplug.command = ['binary', 'unbinary', 'hex', 'unhex']
eagleplug.tags = ['tools']
eagleplug.help = ['binary <text>', 'unbinary <binary>', 'hex <text>', 'unhex <hex>']

module.exports = eagleplug
