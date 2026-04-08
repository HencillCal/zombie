let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
  if (!text) return reply(`⏰ Set a reminder.\n\nUsage: ${prefix + command} 5m Take a break\nSupports: s (seconds), m (minutes), h (hours)`)

  let match = text.match(/^(\d+)(s|m|h)\s+(.+)/i)
  if (!match) return reply(`❌ Invalid format.\n\nUsage: ${prefix + command} 5m Take a break`)

  let [, amount, unit, message] = match
  amount = parseInt(amount)

  let ms = 0
  let unitName = ''
  switch (unit.toLowerCase()) {
    case 's':
      ms = amount * 1000
      unitName = 'second(s)'
      break
    case 'm':
      ms = amount * 60 * 1000
      unitName = 'minute(s)'
      break
    case 'h':
      ms = amount * 60 * 60 * 1000
      unitName = 'hour(s)'
      break
  }

  if (ms > 24 * 60 * 60 * 1000) return reply(`❌ Maximum reminder time is 24 hours.`)
  if (ms < 1000) return reply(`❌ Minimum reminder time is 1 second.`)

  reply(`✅ Reminder set for ${amount} ${unitName}.\nI'll remind you: "${message}"`)

  setTimeout(async () => {
    await conn.sendMessage(m.chat, {
      text: `⏰ *REMINDER* ⏰\n\n@${m.sender.split('@')[0]}, you asked me to remind you:\n\n"${message}"`,
      mentions: [m.sender]
    }, { quoted: m })
  }, ms)
}

eagleplug.help = ['remind <time> <message>']
eagleplug.tags = ['tools']
eagleplug.command = ['remind', 'reminder', 'remin']

module.exports = eagleplug
