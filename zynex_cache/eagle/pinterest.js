const axios = require('axios')

let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
  if (!text) return reply(`📌 Search Pinterest images.\n\nUsage: ${prefix + command} <query>\nExample: ${prefix + command} cute cats`)

  try {
    await reply('🔍 Searching Pinterest...')

    let res
    try {
      res = await axios.get(`https://api.lolhuman.xyz/api/pinterest?apikey=GataDios&query=${encodeURIComponent(text)}`)
      if (res.data && res.data.result && res.data.result.length > 0) {
        let images = res.data.result
        let randomImg = images[Math.floor(Math.random() * images.length)]
        await conn.sendMessage(m.chat, {
          image: { url: randomImg },
          caption: `📌 *Pinterest Search*\n🔍 Query: _${text}_`
        }, { quoted: m })
        return
      }
    } catch (e) {}

    try {
      res = await axios.get(`https://pinterest-api-one.vercel.app/search?q=${encodeURIComponent(text)}`)
      if (res.data && res.data.length > 0) {
        let randomImg = res.data[Math.floor(Math.random() * res.data.length)]
        let imgUrl = randomImg.images_url || randomImg.url || randomImg.image || randomImg
        if (typeof imgUrl === 'string') {
          await conn.sendMessage(m.chat, {
            image: { url: imgUrl },
            caption: `📌 *Pinterest Search*\n🔍 Query: _${text}_`
          }, { quoted: m })
          return
        }
      }
    } catch (e) {}

    try {
      res = await axios.get(`https://api.popcat.xyz/pinterest?q=${encodeURIComponent(text)}`)
      if (res.data && res.data.length > 0) {
        let randomImg = res.data[Math.floor(Math.random() * res.data.length)]
        let imgUrl = randomImg.url || randomImg
        await conn.sendMessage(m.chat, {
          image: { url: imgUrl },
          caption: `📌 *Pinterest Search*\n🔍 Query: _${text}_`
        }, { quoted: m })
        return
      }
    } catch (e) {}

    return reply(`❌ No results found for "${text}". Try a different search term.`)

  } catch (err) {
    return reply(`❌ Error: ${err.message}`)
  }
}

eagleplug.help = ['pinterest <query>']
eagleplug.tags = ['download']
eagleplug.command = ['pinterest']

module.exports = eagleplug
