const axios = require('axios')

let eagleplug = async (m, { conn, reply, sender, prefix, command, participants }) => {
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || []
    const target = mentioned[0]
        || (m.quoted ? (m.quoted.sender || m.quoted.key?.participant) : null)
        || sender

    try {
        await reply('🤠 Creating wanted poster...')

        // Get the target's profile picture
        let ppUrl
        try {
            ppUrl = await conn.profilePictureUrl(target, 'image')
        } catch {
            ppUrl = 'https://i.imgur.com/YIvimNW.png' // default avatar
        }

        const targetName = participants?.find(p => p.id === target)?.name || target.split('@')[0]

        // Use popcat.xyz wanted API (free, no auth)
        const wantedUrl = `https://api.popcat.xyz/wanted?image=${encodeURIComponent(ppUrl)}`

        await conn.sendMessage(m.chat, {
            image: { url: wantedUrl },
            caption:
                `🤠 *WANTED*\n\n` +
                `👤 *Name:* ${targetName}\n` +
                `💰 *Reward:* $1,000,000 DEAD OR ALIVE\n` +
                `⚠️ *Danger Level:* EXTREMELY DANGEROUS\n\n` +
                `_If you see this person, do NOT approach them!_`
        }, { quoted: m })
    } catch (e) {
        reply(`❌ Could not create poster: ${e.message}`)
    }
}

eagleplug.command = ['wanted', 'wantedposter']
eagleplug.tags = ['fun']
eagleplug.help = ['wanted @user', 'wanted (reply to message)']

module.exports = eagleplug
