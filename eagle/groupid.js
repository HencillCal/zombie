let eagleplug = async (m, { conn, reply, text, prefix, command, isOwner, isAdmins, args }) => {

    if (command === 'groupid' || command === 'gcid') {
        if (!m.isGroup) return reply(mess.OnlyGrup)

        let metadata = await conn.groupMetadata(m.chat)
        let msg = `📋 *GROUP INFO*\n━━━━━━━━━━━━━━━━━━━━━\n\n`
        msg += `📛 *Name:* ${metadata.subject}\n`
        msg += `🆔 *ID:* ${m.chat}\n`
        msg += `👑 *Owner:* @${metadata.owner?.split('@')[0] || 'unknown'}\n`
        msg += `👥 *Members:* ${metadata.participants.length}\n`
        msg += `📅 *Created:* ${metadata.creation ? new Date(metadata.creation * 1000).toLocaleDateString() : 'unknown'}\n`
        msg += `📝 *Description:*\n${metadata.desc || 'No description'}\n`
        msg += `\n━━━━━━━━━━━━━━━━━━━━━`

        let mentions = metadata.owner ? [metadata.owner] : []
        return conn.sendMessage(m.chat, { text: msg, mentions }, { quoted: m })
    }

    if (command === 'grouplist' || command === 'gclist' || command === 'listgc') {
        if (!isOwner) return reply(mess.owner)

        let groups = await conn.groupFetchAllParticipating()
        let groupList = Object.values(groups)

        if (groupList.length === 0) return reply('📋 Bot is not in any groups.')

        let msg = `📋 *GROUP LIST*\n━━━━━━━━━━━━━━━━━━━━━\n`
        msg += `📊 Total Groups: ${groupList.length}\n\n`

        groupList.forEach((g, i) => {
            msg += `*${i + 1}.* ${g.subject}\n`
            msg += `   🆔 ${g.id}\n`
            msg += `   👥 ${g.participants.length} members\n\n`
        })

        msg += `━━━━━━━━━━━━━━━━━━━━━`
        return reply(msg)
    }

    if (command === 'memberlist' || command === 'members') {
        if (!m.isGroup) return reply(mess.OnlyGrup)

        let metadata = await conn.groupMetadata(m.chat)
        let participants = metadata.participants

        let admins = participants.filter(p => p.admin)
        let regular = participants.filter(p => !p.admin)

        let msg = `👥 *MEMBER LIST*\n━━━━━━━━━━━━━━━━━━━━━\n`
        msg += `📊 Total: ${participants.length} | Admins: ${admins.length}\n\n`

        if (admins.length > 0) {
            msg += `👑 *Admins:*\n`
            admins.forEach((p, i) => {
                msg += `${i + 1}. @${p.id.split('@')[0]} ${p.admin === 'superadmin' ? '(Super)' : ''}\n`
            })
            msg += `\n`
        }

        msg += `👤 *Members:*\n`
        regular.slice(0, 50).forEach((p, i) => {
            msg += `${i + 1}. @${p.id.split('@')[0]}\n`
        })

        if (regular.length > 50) msg += `\n... and ${regular.length - 50} more`

        msg += `\n━━━━━━━━━━━━━━━━━━━━━`

        let mentions = participants.map(p => p.id)
        return conn.sendMessage(m.chat, { text: msg, mentions }, { quoted: m })
    }
}

eagleplug.command = ['groupid', 'gcid', 'grouplist', 'gclist', 'listgc', 'memberlist', 'members']
eagleplug.tags = ['group']
eagleplug.help = ['groupid', 'grouplist', 'memberlist']

module.exports = eagleplug
