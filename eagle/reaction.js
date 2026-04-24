const axios = require('axios')

const REACTIONS = {
    hug:    { emoji: '🤗', label: 'hugs' },
    slap:   { emoji: '👋', label: 'slaps' },
    pat:    { emoji: '🫶', label: 'pats' },
    kiss:   { emoji: '💋', label: 'kisses' },
    punch:  { emoji: '👊', label: 'punches' },
    poke:   { emoji: '👉', label: 'pokes' },
    wave:   { emoji: '👋', label: 'waves at' },
    cuddle: { emoji: '🥰', label: 'cuddles' },
    smile:  { emoji: '😊', label: 'smiles at' },
    highfive: { emoji: '🙌', label: 'high-fives' },
}

let eagleplug = async (m, { conn, reply, command, sender, pushname, participants }) => {
    const action = command
    const meta = REACTIONS[action]
    if (!meta) return

    // Find tagged person
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || []
    const target = mentioned[0] || (m.quoted ? (m.quoted.sender || m.quoted.key?.participant) : null)

    const senderName = pushname || sender.split('@')[0]
    const targetName = target
        ? (participants?.find(p => p.id === target)?.name || target.split('@')[0])
        : 'everyone'

    try {
        const res = await axios.get(`https://nekos.best/api/v2/${action}`, { timeout: 10000 })
        const gif = res.data?.results?.[0]?.url

        const caption =
            `${meta.emoji} *${senderName}* ${meta.label} *${targetName}*` +
            (res.data?.results?.[0]?.anime_name ? `\n_From: ${res.data.results[0].anime_name}_` : '')

        if (gif) {
            await conn.sendMessage(m.chat, { video: { url: gif }, caption, gifPlayback: true }, { quoted: m })
        } else {
            reply(caption)
        }
    } catch (e) {
        reply(`${meta.emoji} *${senderName}* ${meta.label} *${targetName}*`)
    }
}

eagleplug.command = Object.keys(REACTIONS)
eagleplug.tags = ['fun']
eagleplug.help = ['hug @user', 'slap @user', 'pat @user', 'kiss @user', 'punch @user', 'poke @user', 'wave @user', 'cuddle @user', 'highfive @user']

module.exports = eagleplug
