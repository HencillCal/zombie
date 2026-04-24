const axios = require('axios')
const FormData = require('form-data')

let eagleplug = async (m, { conn, reply, prefix, command, quoted, mime }) => {
    let q = quoted || m
    let mediaMsg = q.message?.imageMessage || q.message?.videoMessage || q.message?.audioMessage || q.message?.documentMessage || q.message?.stickerMessage

    if (!mediaMsg) return reply(`📤 *Convert Media to URL*\n\nReply to an image, video, audio, sticker or document with:\n• ${prefix + command}`)

    try {
        await reply('⏳ Uploading media...')

        let buffer = await conn.downloadMediaMessage(mediaMsg)
        if (!buffer) return reply('❌ Failed to download media.')

        let ext = 'bin'
        let mimeType = mediaMsg.mimetype || 'application/octet-stream'

        if (mimeType.includes('image/jpeg') || mimeType.includes('image/jpg')) ext = 'jpg'
        else if (mimeType.includes('image/png')) ext = 'png'
        else if (mimeType.includes('image/gif')) ext = 'gif'
        else if (mimeType.includes('image/webp')) ext = 'webp'
        else if (mimeType.includes('video/mp4')) ext = 'mp4'
        else if (mimeType.includes('audio/mpeg') || mimeType.includes('audio/mp3')) ext = 'mp3'
        else if (mimeType.includes('audio/ogg')) ext = 'ogg'
        else if (mimeType.includes('audio/mp4')) ext = 'm4a'
        else if (mimeType.includes('application/pdf')) ext = 'pdf'

        let url = null
        let host = ''

        try {
            let form = new FormData()
            form.append('file', buffer, { filename: `upload_${Date.now()}.${ext}`, contentType: mimeType })
            let res = await axios.post('https://tmpfiles.org/api/v1/upload', form, {
                headers: form.getHeaders(),
                timeout: 60000
            })
            if (res.data?.data?.url) {
                url = res.data.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/')
                host = 'tmpfiles.org'
            }
        } catch (e) {}

        if (!url) {
            try {
                let form = new FormData()
                form.append('file', buffer, { filename: `upload_${Date.now()}.${ext}`, contentType: mimeType })
                let res = await axios.post('https://file.io', form, {
                    headers: form.getHeaders(),
                    timeout: 60000
                })
                if (res.data?.link) {
                    url = res.data.link
                    host = 'file.io'
                }
            } catch (e) {}
        }

        if (!url) {
            try {
                let form = new FormData()
                form.append('files[]', buffer, { filename: `upload_${Date.now()}.${ext}`, contentType: mimeType })
                let res = await axios.post('https://uguu.se/upload', form, {
                    headers: form.getHeaders(),
                    timeout: 60000
                })
                if (res.data?.files?.[0]?.url) {
                    url = res.data.files[0].url
                    host = 'uguu.se'
                }
            } catch (e) {}
        }

        if (!url) return reply('❌ Failed to upload. All hosting services are currently unavailable.')

        let sizeKB = (buffer.length / 1024).toFixed(1)
        let sizeMB = (buffer.length / (1024 * 1024)).toFixed(2)
        let size = buffer.length > 1024 * 1024 ? `${sizeMB} MB` : `${sizeKB} KB`

        let msg = `📤 *MEDIA TO URL*\n━━━━━━━━━━━━━━━━━━━━━\n\n`
        msg += `🔗 *URL:* ${url}\n\n`
        msg += `📄 *Type:* ${mimeType}\n`
        msg += `📦 *Size:* ${size}\n`
        msg += `🌐 *Host:* ${host}\n`
        msg += `\n━━━━━━━━━━━━━━━━━━━━━`

        return reply(msg)
    } catch (err) {
        reply('❌ Failed to process media: ' + err.message)
    }
}

eagleplug.command = ['tourl', 'upload', 'mediaurl']
eagleplug.tags = ['tools']
eagleplug.help = ['tourl (reply to media)']

module.exports = eagleplug
