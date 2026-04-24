const axios = require('axios')

let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
    if (!text) return reply(`🌐 Fetch content from a URL.\n\nUsage:\n• ${prefix + command} https://example.com\n• ${prefix + command} https://api.example.com/data`)

    let url = text.trim()
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url

    try {
        await reply('⏳ Fetching URL...')

        let res = await axios.get(url, {
            timeout: 15000,
            maxRedirects: 5,
            headers: { 'User-Agent': 'Mozilla/5.0' },
            validateStatus: () => true
        })

        let statusCode = res.status
        let contentType = res.headers['content-type'] || 'unknown'
        let contentLength = res.headers['content-length'] || 'unknown'
        let server = res.headers['server'] || 'unknown'
        let finalUrl = res.request?.res?.responseUrl || url

        let msg = `🌐 *URL FETCH RESULT*\n━━━━━━━━━━━━━━━━━━━━━\n\n`
        msg += `🔗 *URL:* ${url}\n`
        if (finalUrl !== url) msg += `↪️ *Redirected:* ${finalUrl}\n`
        msg += `📊 *Status:* ${statusCode}\n`
        msg += `📄 *Content-Type:* ${contentType}\n`
        msg += `📦 *Size:* ${contentLength !== 'unknown' ? formatSize(parseInt(contentLength)) : 'unknown'}\n`
        msg += `🖥️ *Server:* ${server}\n`

        if (typeof res.data === 'object') {
            let json = JSON.stringify(res.data, null, 2)
            if (json.length > 3000) json = json.substring(0, 3000) + '\n... (truncated)'
            msg += `\n📋 *Response (JSON):*\n\`\`\`${json}\`\`\``
        } else if (typeof res.data === 'string') {
            let body = res.data.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
            if (body.length > 1500) body = body.substring(0, 1500) + '... (truncated)'
            if (body.length > 0) {
                msg += `\n📋 *Response (Text):*\n${body}`
            }
        }

        msg += `\n\n━━━━━━━━━━━━━━━━━━━━━`

        return reply(msg)
    } catch (err) {
        if (err.code === 'ENOTFOUND') return reply(`❌ Domain not found: ${url}`)
        if (err.code === 'ECONNREFUSED') return reply(`❌ Connection refused: ${url}`)
        if (err.code === 'ETIMEDOUT' || err.message.includes('timeout')) return reply(`❌ Request timed out.`)
        return reply(`❌ Failed to fetch: ${err.message}`)
    }
}

function formatSize(bytes) {
    if (isNaN(bytes)) return 'unknown'
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

eagleplug.command = ['fetch', 'get', 'curl']
eagleplug.tags = ['tools']
eagleplug.help = ['fetch <url>']

module.exports = eagleplug
