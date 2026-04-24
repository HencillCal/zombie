const axios = require('axios')

let eagleplug = async (m, { conn, text, reply, prefix, command, quoted, args }) => {

    if (command === 'toimg' || command === 'toimage') {
        let url = text?.trim()
        if (!url && quoted?.url) url = quoted.url
        if (!url) return reply(`🖼️ Convert a URL to an image.\n\nUsage: ${prefix + command} <url>`)
        if (!/^https?:\/\//i.test(url)) url = 'https://' + url

        try {
            await reply('⏳ Fetching image...')
            let res = await axios.get(url, { responseType: 'arraybuffer', timeout: 30000, headers: { 'User-Agent': 'Mozilla/5.0' } })
            let buffer = Buffer.from(res.data)
            await conn.sendMessage(m.chat, { image: buffer, caption: `🖼️ Image from:\n${url}` }, { quoted: m })
        } catch (e) {
            reply('❌ Failed to fetch image from that URL.')
        }
    }

    if (command === 'tovid' || command === 'tovideo') {
        let url = text?.trim()
        if (!url && quoted?.url) url = quoted.url
        if (!url) return reply(`🎬 Convert a URL to a video.\n\nUsage: ${prefix + command} <url>`)
        if (!/^https?:\/\//i.test(url)) url = 'https://' + url

        try {
            await reply('⏳ Fetching video...')
            let res = await axios.get(url, { responseType: 'arraybuffer', timeout: 60000, headers: { 'User-Agent': 'Mozilla/5.0' } })
            let buffer = Buffer.from(res.data)
            await conn.sendMessage(m.chat, { video: buffer, caption: `🎬 Video from:\n${url}` }, { quoted: m })
        } catch (e) {
            reply('❌ Failed to fetch video from that URL.')
        }
    }

    if (command === 'toaud' || command === 'toaudio') {
        let url = text?.trim()
        if (!url && quoted?.url) url = quoted.url
        if (!url) return reply(`🎵 Convert a URL to audio.\n\nUsage: ${prefix + command} <url>`)
        if (!/^https?:\/\//i.test(url)) url = 'https://' + url

        try {
            await reply('⏳ Fetching audio...')
            let res = await axios.get(url, { responseType: 'arraybuffer', timeout: 60000, headers: { 'User-Agent': 'Mozilla/5.0' } })
            let buffer = Buffer.from(res.data)
            await conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg' }, { quoted: m })
        } catch (e) {
            reply('❌ Failed to fetch audio from that URL.')
        }
    }

    if (command === 'todoc' || command === 'todocument') {
        let url = text?.trim()
        if (!url && quoted?.url) url = quoted.url
        if (!url) return reply(`📄 Convert a URL to a document.\n\nUsage: ${prefix + command} <url>`)
        if (!/^https?:\/\//i.test(url)) url = 'https://' + url

        try {
            await reply('⏳ Fetching document...')
            let res = await axios.get(url, { responseType: 'arraybuffer', timeout: 60000, headers: { 'User-Agent': 'Mozilla/5.0' } })
            let buffer = Buffer.from(res.data)
            let contentType = res.headers['content-type'] || 'application/octet-stream'
            let ext = getExtFromMime(contentType)
            let fileName = url.split('/').pop().split('?')[0] || `file_${Date.now()}.${ext}`
            await conn.sendMessage(m.chat, { document: buffer, mimetype: contentType, fileName }, { quoted: m })
        } catch (e) {
            reply('❌ Failed to fetch document from that URL.')
        }
    }

    if (command === 'toptt' || command === 'tovoice') {
        let url = text?.trim()
        if (!url && quoted?.url) url = quoted.url
        if (!url) return reply(`🎤 Convert a URL to a voice note.\n\nUsage: ${prefix + command} <url>`)
        if (!/^https?:\/\//i.test(url)) url = 'https://' + url

        try {
            await reply('⏳ Fetching audio...')
            let res = await axios.get(url, { responseType: 'arraybuffer', timeout: 60000, headers: { 'User-Agent': 'Mozilla/5.0' } })
            let buffer = Buffer.from(res.data)
            await conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: m })
        } catch (e) {
            reply('❌ Failed to fetch voice note from that URL.')
        }
    }

    if (command === 'tosticker' || command === 'tos') {
        let url = text?.trim()
        if (!url && quoted?.url) url = quoted.url
        if (!url) return reply(`🎨 Convert a URL to a sticker.\n\nUsage: ${prefix + command} <url>`)
        if (!/^https?:\/\//i.test(url)) url = 'https://' + url

        try {
            await reply('⏳ Creating sticker...')
            let res = await axios.get(url, { responseType: 'arraybuffer', timeout: 30000, headers: { 'User-Agent': 'Mozilla/5.0' } })
            let buffer = Buffer.from(res.data)
            await conn.sendMessage(m.chat, { sticker: buffer, packname: global.botname || 'ZYNEX', author: global.ownername || 'Bot' }, { quoted: m })
        } catch (e) {
            reply('❌ Failed to create sticker from that URL.')
        }
    }

    if (command === 'urlconvert' || command === 'urlto') {
        if (!text) return reply(`🔄 *URL Converter*\n\nConvert any direct URL to different media types.\n\n*Commands:*\n• ${prefix}toimg <url> — Send as image\n• ${prefix}tovid <url> — Send as video\n• ${prefix}toaud <url> — Send as audio\n• ${prefix}toptt <url> — Send as voice note\n• ${prefix}todoc <url> — Send as document\n• ${prefix}tosticker <url> — Send as sticker`)
    }
}

function getExtFromMime(mime) {
    const map = {
        'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/webp': 'webp',
        'video/mp4': 'mp4', 'audio/mpeg': 'mp3', 'audio/ogg': 'ogg',
        'application/pdf': 'pdf', 'application/zip': 'zip',
        'text/plain': 'txt', 'text/html': 'html'
    }
    return map[mime] || 'bin'
}

eagleplug.command = ['toimg', 'toimage', 'tovid', 'tovideo', 'toaud', 'toaudio', 'todoc', 'todocument', 'toptt', 'tovoice', 'tosticker', 'tos', 'urlconvert', 'urlto']
eagleplug.tags = ['tools']
eagleplug.help = ['urlconvert', 'toimg <url>', 'tovid <url>', 'toaud <url>', 'toptt <url>', 'todoc <url>', 'tosticker <url>']

module.exports = eagleplug
