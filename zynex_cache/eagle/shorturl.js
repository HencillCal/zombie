const axios = require('axios')

let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
  if (!text) return reply(`🔗 Shorten a URL.\n\nUsage: ${prefix + command} https://example.com`)

  let url = text.trim()
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url

  try {
    let res = await axios.get(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`)
    let shortened = res.data

    if (shortened && shortened.startsWith('http')) {
      reply(`🔗 *URL Shortened*\n\n📝 *Original:* ${url}\n✅ *Short:* ${shortened}`)
    } else {
      reply('❌ Failed to shorten URL. Make sure the URL is valid.')
    }
  } catch (err) {
    reply(`❌ Error: ${err.message}`)
  }
}

eagleplug.help = ['shorturl <url>', 'short <url>']
eagleplug.tags = ['tools']
eagleplug.command = ['shorturl', 'short']

module.exports = eagleplug
