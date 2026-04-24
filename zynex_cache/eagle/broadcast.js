let eagleplug = async (m, { conn, text, reply, prefix, command, isOwner }) => {
  if (!isOwner) return reply(mess.owner)
  if (!text) return reply(`📢 Broadcast a message to all groups.\n\nUsage: ${prefix + command} <message>\nExample: ${prefix + command} Hello everyone!`)

  try {
    let groups = await conn.groupFetchAllParticipating()
    let groupIds = Object.keys(groups)

    if (groupIds.length === 0) return reply('❌ Bot is not in any groups.')

    await reply(`📢 Broadcasting to *${groupIds.length}* groups...\n⏳ Please wait...`)

    let success = 0
    let failed = 0

    for (let id of groupIds) {
      try {
        await conn.sendMessage(id, {
          text: `📢 *BROADCAST*\n━━━━━━━━━━━━━━━━━━━━━\n\n${text}\n\n━━━━━━━━━━━━━━━━━━━━━\n_From: ${global.botname || 'ZYNEX-MD'}_`
        })
        success++
        await new Promise(r => setTimeout(r, 1000))
      } catch (e) {
        failed++
      }
    }

    return reply(`✅ *Broadcast Complete!*\n\n📤 Sent: ${success} groups\n❌ Failed: ${failed} groups\n📊 Total: ${groupIds.length} groups`)

  } catch (err) {
    return reply(`❌ Error: ${err.message}`)
  }
}

eagleplug.help = ['broadcast <message>']
eagleplug.tags = ['owner']
eagleplug.command = ['broadcast', 'bc']

module.exports = eagleplug
