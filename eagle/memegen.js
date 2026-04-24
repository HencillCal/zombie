const axios = require('axios')

// Popular meme templates from memegen.link
const TEMPLATES = [
    { id: 'drake', name: 'Drake Pointing', desc: 'Nah / Yea' },
    { id: 'doge', name: 'Doge', desc: 'such / very / wow' },
    { id: 'gb', name: 'Gru Plan', desc: 'Step 1 / Step 2 / Step 3 / Twist' },
    { id: 'buzz', name: 'Buzz Lightyear', desc: 'X / Everywhere' },
    { id: 'fine', name: "This is fine", desc: 'fine / fine' },
    { id: 'icanhas', name: 'I Can Has', desc: 'top text / bottom text' },
    { id: 'success', name: 'Success Kid', desc: 'top text / bottom text' },
    { id: 'yuno', name: 'Y U No', desc: 'subject / Y U NO text' },
    { id: 'aint-nobody-got-time', name: "Ain't Nobody Got Time", desc: 'top text / bottom text' },
    { id: 'ds', name: 'Distracted Boyfriend', desc: 'girlfriend / boyfriend / other girl' },
]

let eagleplug = async (m, { conn, reply, sendBtn, text, command, prefix }) => {
    if (command === 'memelist' || command === 'memetemplates') {
        const list = TEMPLATES.map((t, i) => `${i + 1}. *${t.name}* (\`${t.id}\`) — ${t.desc}`).join('\n')
        return sendBtn(
            '🎭 Meme Templates',
            `╭──〘 *🎭 Meme Templates* 〙──╮\n${list}\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}meme drake | Nah | Yeah`, text: '🎭 Drake Meme' },
                { id: `${prefix}meme doge | much wow | very meme`, text: '🐶 Doge Meme' },
                { id: `${prefix}meme buzz | X | Everywhere`, text: '🚀 Buzz Meme' },
            ],
            `${prefix}meme <template> | <top> | <bottom>`
        )
    }

    if (!text) return sendBtn(
        '🎭 Meme Generator',
        `╭──〘 *🎭 Custom Meme Generator* 〙──╮\n┃ Create memes with popular templates.\n┃\n┃ Usage: ${prefix}meme <template> | <top> | <bottom>\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}memelist`, text: '📋 See Templates' },
            { id: `${prefix}meme drake | Nah | Yeah`, text: '🎭 Try Drake Meme' },
            { id: `${prefix}meme doge | such meme | very wow`, text: '🐶 Try Doge Meme' },
        ],
        `${prefix}meme drake | top text | bottom text`
    )

    if (command === 'caption') {
        // Custom caption on replied image using memegen
        const parts = text.split('|').map(p => p.trim())
        if (parts.length < 2) return reply(`Usage: _${prefix}caption | top text | bottom text_`)
        const top = encodeURIComponent(parts[0] || '_')
        const bottom = encodeURIComponent(parts[1] || '_')
        const url = `https://api.memegen.link/images/custom/${top}/${bottom}.png?background=${encodeURIComponent('https://i.imgur.com/ZaFqyOH.png')}`
        try {
            await conn.sendMessage(m.chat, { image: { url }, caption: '🎭 Meme generated!' }, { quoted: m })
        } catch (e) {
            reply(`❌ Failed: ${e.message}`)
        }
        return
    }

    const parts = text.split('|').map(p => p.trim())
    const templateInput = parts[0]?.toLowerCase()
    const template = TEMPLATES.find(t => t.id === templateInput || t.name.toLowerCase().includes(templateInput)) || TEMPLATES[0]

    const lines = parts.slice(1)
    if (lines.length < 1) return reply(
        `❌ Please provide text lines.\n\n` +
        `Example: _${prefix}meme ${template.id} | top text | bottom text_\n` +
        `This template needs: _${template.desc}_`
    )

    const encoded = lines.map(l => encodeURIComponent(l.replace(/ /g, '_') || '_'))
    while (encoded.length < 2) encoded.push('_')

    const url = `https://api.memegen.link/images/${template.id}/${encoded.join('/')}.png`

    try {
        await conn.sendMessage(m.chat, {
            image: { url },
            caption: `🎭 *${template.name}*`
        }, { quoted: m })
    } catch (e) {
        reply(`❌ Failed to generate meme: ${e.message}\n\nTry: _${prefix}memelist_ to see templates`)
    }
}

eagleplug.command = ['meme', 'memegen', 'memelist', 'memetemplates', 'caption']
eagleplug.tags = ['fun']
eagleplug.help = ['meme <template> | <top> | <bottom>', 'memelist']

module.exports = eagleplug
