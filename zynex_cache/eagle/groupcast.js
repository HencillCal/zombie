const fs = require('fs')

async function downloadMedia(conn, message) {
    const buf = await conn.downloadMediaMessage(message)
    return buf
}

let eagleplug = async (m, { conn, command, text, reply, args, prefix, isOwner, isAdmins, participants }) => {
    if (!m.isGroup) return reply(mess.OnlyGrup)
    if (!isOwner && !isAdmins) return reply(mess.admin)

    if (command === 'gtext' || command === 'grouptext') {
        if (!text) return reply(`📢 Send a text update to the group.\n\nUsage: ${prefix + command} Your announcement here`)

        const mentions = participants.map(p => p.id)

        try {
            await conn.sendMessage(m.chat, {
                text: `📢 *GROUP UPDATE*\n━━━━━━━━━━━━━━━━━━━━━\n\n${text}\n\n━━━━━━━━━━━━━━━━━━━━━\n_Sent by @${m.sender.split('@')[0]}_`,
                mentions: mentions
            })
            return reply(`✅ Group update sent and all members tagged!`)
        } catch (err) {
            return reply(`❌ Failed to send update: ${err.message}`)
        }
    }

    if (command === 'gimage' || command === 'groupimage') {
        const quoted = m.quoted || m
        const mime = (quoted.msg || quoted).mimetype || ''

        if (!mime.startsWith('image/')) {
            return reply(`🖼️ Send or reply to an image.\n\nUsage: ${prefix + command} [caption]`)
        }

        const mentions = participants.map(p => p.id)

        try {
            await reply('⏳ Sending image update...')
            const buffer = await downloadMedia(conn, quoted.msg || quoted)
            const caption = text || ''

            await conn.sendMessage(m.chat, {
                image: buffer,
                caption: `📢 *GROUP UPDATE*\n━━━━━━━━━━━━━━━━━━━━━\n\n${caption}\n\n━━━━━━━━━━━━━━━━━━━━━\n_Sent by @${m.sender.split('@')[0]}_`,
                mentions: mentions
            })
            return reply(`✅ Image update sent to group!`)
        } catch (err) {
            return reply(`❌ Failed to send image update: ${err.message}`)
        }
    }

    if (command === 'gvideo' || command === 'groupvideo') {
        const quoted = m.quoted || m
        const mime = (quoted.msg || quoted).mimetype || ''

        if (!mime.startsWith('video/')) {
            return reply(`🎬 Send or reply to a video.\n\nUsage: ${prefix + command} [caption]`)
        }

        const mentions = participants.map(p => p.id)

        try {
            await reply('⏳ Sending video update...')
            const buffer = await downloadMedia(conn, quoted.msg || quoted)
            const caption = text || ''

            await conn.sendMessage(m.chat, {
                video: buffer,
                caption: `📢 *GROUP UPDATE*\n━━━━━━━━━━━━━━━━━━━━━\n\n${caption}\n\n━━━━━━━━━━━━━━━━━━━━━\n_Sent by @${m.sender.split('@')[0]}_`,
                mentions: mentions
            })
            return reply(`✅ Video update sent to group!`)
        } catch (err) {
            return reply(`❌ Failed to send video update: ${err.message}`)
        }
    }

    if (command === 'gaudio' || command === 'groupaudio') {
        const quoted = m.quoted || m
        const mime = (quoted.msg || quoted).mimetype || ''

        if (!mime.startsWith('audio/') && !mime.includes('ogg')) {
            return reply(`🎵 Send or reply to an audio.\n\nUsage: ${prefix + command}`)
        }

        const mentions = participants.map(p => p.id)

        try {
            await reply('⏳ Sending audio update...')
            const buffer = await downloadMedia(conn, quoted.msg || quoted)

            await conn.sendMessage(m.chat, {
                text: `📢 *GROUP UPDATE*\n━━━━━━━━━━━━━━━━━━━━━\n_Audio update from @${m.sender.split('@')[0]}_`,
                mentions: mentions
            })
            await conn.sendMessage(m.chat, {
                audio: buffer,
                mimetype: 'audio/mp4',
                ptt: true
            })
            return reply(`✅ Audio update sent to group!`)
        } catch (err) {
            return reply(`❌ Failed to send audio update: ${err.message}`)
        }
    }

    let helpMsg = `📢 *GROUP UPDATE COMMANDS*\n`
    helpMsg += `━━━━━━━━━━━━━━━━━━━━━\n\n`
    helpMsg += `Send updates to the group with all members tagged:\n\n`
    helpMsg += `📝 *${prefix}gtext* <text>\n  Text update\n\n`
    helpMsg += `🖼️ *${prefix}gimage* [caption]\n  Image update (send/reply to image)\n\n`
    helpMsg += `🎬 *${prefix}gvideo* [caption]\n  Video update (send/reply to video)\n\n`
    helpMsg += `🎵 *${prefix}gaudio*\n  Audio update (send/reply to audio)\n`
    helpMsg += `━━━━━━━━━━━━━━━━━━━━━\n`
    helpMsg += `_Only admins and owner can use these commands._`
    return reply(helpMsg)
}

eagleplug.command = ['gtext', 'grouptext', 'gimage', 'groupimage', 'gvideo', 'groupvideo', 'gaudio', 'groupaudio', 'groupcast', 'gcast']
eagleplug.tags = ['group']
eagleplug.help = ['groupcast']

module.exports = eagleplug
