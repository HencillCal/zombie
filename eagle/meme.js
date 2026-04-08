const axios = require('axios')

let eagleplug = async (m, { conn, reply }) => {
  try {
    let res = await axios.get('https://meme-api.com/gimme', { timeout: 10000 })
    let data = res.data

    if (!data.url) return reply('❌ Failed to fetch meme. Try again.')

    await conn.sendMessage(m.chat, {
      image: { url: data.url },
      caption: `😂 *${data.title}*\n\n👍 ${data.ups} upvotes | 📌 r/${data.subreddit}`
    }, { quoted: m })
  } catch {
    reply('❌ Failed to fetch meme. Try again later.')
  }
}

eagleplug.help = ['meme']
eagleplug.tags = ['fun']
eagleplug.command = ['meme', 'memes']

module.exports = eagleplug
