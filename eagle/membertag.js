let eagleplug = async (m, { conn, reply, text, isOwner, prefix, command }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup)
    if (!isOwner) return reply(global.mess.owner)

    if (!text) {
        return reply(`🏷️ *MEMBER TAG*\n\nSet a member tag (like Founder) in this group.\n\n*Usage:*\n• ${prefix + command} Founder\n• ${prefix + command} remove`)
    }

    const isRemove = text.toLowerCase() === 'remove'
    const tagText = isRemove ? '' : text.slice(0, 30)

    try {
        const content = {
            protocolMessage: {
                type: 30,
                memberLabel: isRemove
                    ? { label: '', labelTimestamp: Math.floor(Date.now() / 1000) }
                    : { label: tagText, labelTimestamp: Math.floor(Date.now() / 1000) }
            }
        }

        await conn.relayMessage(m.chat, content, {
            additionalNodes: [
                {
                    tag: 'meta',
                    attrs: {
                        tag_reason: 'user_update',
                        appdata: 'member_tag'
                    },
                    content: undefined
                }
            ]
        })

        if (isRemove) {
            reply('✅ Member tag has been removed.')
        } else {
            reply(`✅ Member tag set to: *${tagText}*`)
        }
    } catch (e) {
        reply(`❌ Failed: ${e.message}`)
    }
}

eagleplug.command = ['membertag', 'mtag']
eagleplug.tags = ['group']
eagleplug.help = ['membertag']

module.exports = eagleplug
