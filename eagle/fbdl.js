const axios = require('axios')

let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
  if (!text) return reply(`📥 Download Facebook videos.\n\nUsage: ${prefix + command} <url>\nExample: ${prefix + command} https://www.facebook.com/watch?v=123456`)

  if (!text.match(/facebook\.com|fb\.watch|fb\.com/i)) {
    return reply('❌ Please provide a valid Facebook URL.')
  }

  try {
    await reply('⏳ Downloading Facebook video...')

    let videoUrl = null
    let title = 'Facebook Video'

    try {
      let res = await axios.get(`https://api.lolhuman.xyz/api/facebook?apikey=GataDios&url=${encodeURIComponent(text)}`)
      if (res.data && res.data.result) {
        videoUrl = res.data.result.url || res.data.result
        title = res.data.result.title || title
      }
    } catch (e) {}

    if (!videoUrl) {
      try {
        let res = await axios.get(`https://api.popcat.xyz/fbdownload?url=${encodeURIComponent(text)}`)
        if (res.data && res.data.url) {
          videoUrl = res.data.url
          title = res.data.title || title
        }
      } catch (e) {}
    }

    if (!videoUrl) {
      try {
        let res = await axios.get(`https://nayan-video-downloader.vercel.app/api/fbdown?url=${encodeURIComponent(text)}`)
        if (res.data && res.data.result) {
          videoUrl = res.data.result.hd || res.data.result.sd || res.data.result.url
          title = res.data.result.title || title
        }
      } catch (e) {}
    }

    if (!videoUrl) {
      return reply('❌ Failed to download video. The URL may be invalid or the video is private.')
    }

    await conn.sendMessage(m.chat, {
      video: { url: videoUrl },
      caption: `📥 *Facebook Download*\n📌 Title: _${title}_`,
      mimetype: 'video/mp4'
    }, { quoted: m })

  } catch (err) {
    return reply(`❌ Error: ${err.message}`)
  }
}

eagleplug.help = ['fbdl <url>']
eagleplug.tags = ['download']
eagleplug.command = ['fbdl', 'fb', 'facebook']

module.exports = eagleplug
