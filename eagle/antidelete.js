let eagleplug = async (m, { conn, text, reply, prefix, command, isOwner, args }) => {
    if (!isOwner) return reply(mess.owner)

    if (!text) {
        let current = global.antidelete ? 'ON' : 'OFF'
        return reply(`🗑️ *Anti-Delete*\n\nCurrent Status: *${current}*\n\nUsage:\n• ${prefix + command} on\n• ${prefix + command} off`)
    }

    let option = text.toLowerCase().trim()

    if (option === 'on' || option === '1' || option === 'true' || option === 'enable') {
        global.antidelete = true
        reply('✅ Anti-Delete has been *enabled*.\n\nDeleted messages will now be forwarded to you.')
    } else if (option === 'off' || option === '0' || option === 'false' || option === 'disable') {
        global.antidelete = false
        reply('❌ Anti-Delete has been *disabled*.\n\nDeleted messages will no longer be tracked.')
    } else {
        reply(`❌ Invalid option. Use *on* or *off*.\n\nExample: ${prefix + command} on`)
    }
}

eagleplug.command = ['antidelete', 'antidel']
eagleplug.tags = ['owner']
eagleplug.help = ['antidelete on/off']

module.exports = eagleplug
