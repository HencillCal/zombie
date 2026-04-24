const axios = require('axios')

let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
  if (command === 'readqr') {
    if (!m.quoted || !m.quoted.message) return reply(`📷 Reply to an image containing a QR code to read it.`)

    let quotedMsg = m.quoted.message
    let imageMsg = quotedMsg.imageMessage || quotedMsg.viewOnceMessage?.message?.imageMessage
    if (!imageMsg) return reply('❌ Please reply to an image.')

    try {
      await reply('⏳ Reading QR code...')
      let buffer = await conn.downloadMediaMessage(m.quoted)
      let FormData = require('form-data')
      let form = new FormData()
      form.append('file', buffer, { filename: 'qr.png', contentType: 'image/png' })

      let res = await axios.post('https://api.qrserver.com/v1/read-qr-code/', form, {
        headers: form.getHeaders()
      })

      if (res.data && res.data[0] && res.data[0].symbol && res.data[0].symbol[0]) {
        let data = res.data[0].symbol[0].data
        if (data) {
          reply(`📷 *QR Code Result:*\n\n${data}`)
        } else {
          reply('❌ No QR code found in the image.')
        }
      } else {
        reply('❌ Could not read QR code.')
      }
    } catch (err) {
      reply(`❌ Error: ${err.message}`)
    }
    return
  }

  if (!text) return reply(`📱 Generate a QR code.\n\nUsage: ${prefix + command} <text or url>\n\nTo read a QR: reply to an image with ${prefix}readqr`)

  try {
    let url = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(text)}`
    await conn.sendMessage(m.chat, {
      image: { url: url },
      caption: `📱 *QR Code Generated*\n\n📝 *Data:* ${text}`
    }, { quoted: m })
  } catch (err) {
    reply(`❌ Error: ${err.message}`)
  }
}

eagleplug.help = ['qr <text>', 'readqr (reply to image)']
eagleplug.tags = ['tools']
eagleplug.command = ['qr', 'qrcode', 'readqr']

module.exports = eagleplug
