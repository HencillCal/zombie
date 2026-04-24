let eagleplug = async (m, { conn, text, reply, prefix, command, isOwner }) => {
  if (!isOwner) return reply(mess.owner)

  if (!global.db) global.db = {}
  if (!global.db.data) global.db.data = {}
  if (!global.db.data.banned) global.db.data.banned = []

  if (command === 'ban') {
    let users = m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : m.quoted ? m.quoted.sender : null
    if (!users && text) {
      let num = text.replace(/[^0-9]/g, '')
      if (num.length >= 7) users = num + '@s.whatsapp.net'
    }

    if (!users) return reply(`🚫 Ban a user from using the bot.\n\nUsage: ${prefix + command} @user\nOr reply to a user's message with ${prefix + command}`)

    if (users === conn.decodeJid(conn.user.id)) return reply('❌ Cannot ban the bot itself!')

    if (global.db.data.banned.includes(users)) {
      return reply(`⚠️ @${users.split('@')[0]} is already banned.`, null, { mentions: [users] })
    }

    global.db.data.banned.push(users)
    return reply(`🚫 *Banned!*\n\n@${users.split('@')[0]} has been banned from using the bot.`, null, { mentions: [users] })
  }

  if (command === 'unban') {
    let users = m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : m.quoted ? m.quoted.sender : null
    if (!users && text) {
      let num = text.replace(/[^0-9]/g, '')
      if (num.length >= 7) users = num + '@s.whatsapp.net'
    }

    if (!users) return reply(`✅ Unban a user.\n\nUsage: ${prefix + command} @user\nOr reply to a user's message with ${prefix + command}`)

    let idx = global.db.data.banned.indexOf(users)
    if (idx === -1) {
      return reply(`⚠️ @${users.split('@')[0]} is not banned.`, null, { mentions: [users] })
    }

    global.db.data.banned.splice(idx, 1)
    return reply(`✅ *Unbanned!*\n\n@${users.split('@')[0]} can now use the bot again.`, null, { mentions: [users] })
  }

  if (command === 'banlist') {
    if (global.db.data.banned.length === 0) {
      return reply('📋 *Ban List*\n\nNo users are currently banned.')
    }

    let list = '🚫 *Ban List*\n━━━━━━━━━━━━━━━━━━━━━\n\n'
    global.db.data.banned.forEach((user, i) => {
      list += `${i + 1}. @${user.split('@')[0]}\n`
    })
    list += '\n━━━━━━━━━━━━━━━━━━━━━'

    return conn.sendMessage(m.chat, {
      text: list,
      mentions: global.db.data.banned
    }, { quoted: m })
  }
}

eagleplug.help = ['ban @user', 'unban @user', 'banlist']
eagleplug.tags = ['owner']
eagleplug.command = ['ban', 'unban', 'banlist']

module.exports = eagleplug
