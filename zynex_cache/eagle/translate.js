const axios = require('axios')

let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
  if (!text) return reply(`🌐 Translate text to any language.\n\nUsage: ${prefix + command} en|es Hello world\nOr reply to a message: ${prefix + command} es`)

  let langpair, query

  if (m.quoted && m.quoted.text) {
    let lang = text.trim()
    if (lang.includes('|')) {
      langpair = lang
    } else {
      langpair = `auto|${lang}`
    }
    query = m.quoted.text
  } else {
    let parts = text.split(' ')
    let firstPart = parts[0]
    if (firstPart.includes('|')) {
      langpair = firstPart
      query = parts.slice(1).join(' ')
    } else if (parts.length > 1) {
      langpair = `auto|${firstPart}`
      query = parts.slice(1).join(' ')
    } else {
      return reply(`❌ Please provide a language and text.\n\nUsage: ${prefix + command} en|es Hello world\nOr: ${prefix + command} es Hello world`)
    }
  }

  if (!query) return reply('❌ No text to translate.')

  try {
    let url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(query)}&langpair=${encodeURIComponent(langpair)}`
    let res = await axios.get(url)

    if (res.data && res.data.responseData) {
      let translated = res.data.responseData.translatedText
      let match = res.data.responseData.match || 0
      reply(`🌐 *Translation*\n\n📝 *Original:* ${query}\n🔄 *Translated:* ${translated}\n🎯 *Match:* ${(match * 100).toFixed(1)}%`)
    } else {
      reply('❌ Translation failed. Please try again.')
    }
  } catch (err) {
    reply(`❌ Error: ${err.message}`)
  }
}

eagleplug.help = ['translate <lang> <text>', 'tr <lang> <text>']
eagleplug.tags = ['tools']
eagleplug.command = ['translate', 'tr', 'trt']

module.exports = eagleplug
