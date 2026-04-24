const shipMessages = [
  { min: 0, max: 20, emoji: '💔', msg: 'Not meant to be... at all.' },
  { min: 21, max: 40, emoji: '😬', msg: 'Awkward... maybe just stay friends.' },
  { min: 41, max: 60, emoji: '😏', msg: 'There might be something there!' },
  { min: 61, max: 80, emoji: '😍', msg: 'Great match! Sparks are flying!' },
  { min: 81, max: 99, emoji: '💕', msg: 'Almost perfect! Amazing chemistry!' },
  { min: 100, max: 100, emoji: '💘', msg: 'PERFECT MATCH! Soulmates detected!' }
]

let eagleplug = async (m, { conn, reply, command }) => {
  let user1, user2

  if (m.mentionedJid && m.mentionedJid.length >= 2) {
    user1 = m.mentionedJid[0]
    user2 = m.mentionedJid[1]
  } else if (m.mentionedJid && m.mentionedJid.length === 1 && m.quoted) {
    user1 = m.mentionedJid[0]
    user2 = m.quoted.sender
  } else if (m.mentionedJid && m.mentionedJid.length === 1) {
    user1 = m.sender
    user2 = m.mentionedJid[0]
  } else if (m.quoted) {
    user1 = m.sender
    user2 = m.quoted.sender
  } else {
    return reply(`💕 Ship two people together!\n\nUsage:\n• Tag two people: ${global.prefix || '.'}${command} @user1 @user2\n• Reply to someone and tag another\n• Reply to someone to ship with yourself`)
  }

  let combined = user1.replace(/[^0-9]/g, '') + user2.replace(/[^0-9]/g, '')
  let hash = 0
  for (let i = 0; i < combined.length; i++) {
    hash = ((hash << 5) - hash) + combined.charCodeAt(i)
    hash |= 0
  }
  let percentage = Math.abs(hash) % 101

  let result = shipMessages.find(s => percentage >= s.min && percentage <= s.max)

  let bar = ''
  let filled = Math.floor(percentage / 10)
  for (let i = 0; i < 10; i++) {
    bar += i < filled ? '█' : '░'
  }

  let name1 = user1.split('@')[0]
  let name2 = user2.split('@')[0]

  let text = `${result.emoji} *LOVE CALCULATOR* ${result.emoji}\n\n`
  text += `@${name1} ❤️ @${name2}\n\n`
  text += `[${bar}] ${percentage}%\n\n`
  text += `${result.msg}`

  await conn.sendMessage(m.chat, {
    text: text,
    mentions: [user1, user2]
  }, { quoted: m })
}

eagleplug.help = ['ship @user1 @user2']
eagleplug.tags = ['fun']
eagleplug.command = ['ship', 'match']

module.exports = eagleplug
