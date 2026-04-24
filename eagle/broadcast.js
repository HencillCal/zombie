let eagleplug = async (m, { conn, text, reply, prefix, command, isOwner }) => {
    if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.')

    if (command === 'broadcast' || command === 'bc') {
        if (!text) return reply(
            `📢 *Broadcast*\n\n` +
            `Send a message to all groups:\n` +
            `_${prefix}bc <message>_\n\n` +
            `Send to all saved users:\n` +
            `_${prefix}bcpv <message>_`
        )

        let groups = []
        try {
            const allChats = await conn.groupFetchAllParticipating()
            groups = Object.keys(allChats || {})
        } catch (e) {
            return reply(`❌ Failed to fetch groups: ${e.message}`)
        }

        if (groups.length === 0) return reply('❌ Bot is not in any groups.')

        await reply(
            `📢 *Broadcasting to ${groups.length} groups...*\n` +
            `⏳ Please wait (1 msg/sec to avoid bans)`
        )

        let success = 0, failed = 0

        for (const id of groups) {
            try {
                await conn.sendMessage(id, {
                    text: `📢 *BROADCAST*\n━━━━━━━━━━━━━━━━━━━━━\n\n${text}\n\n━━━━━━━━━━━━━━━━━━━━━\n_From: ${global.botname || 'ZYNEX-MD'}_`
                })
                success++
            } catch {
                failed++
            }
            await new Promise(r => setTimeout(r, 1000))
        }

        return reply(
            `╭══〘 *BROADCAST DONE* 〙══⊷\n` +
            `┃❍ *Total Groups:* ${groups.length}\n` +
            `┃❍ *Sent:* ✅ ${success}\n` +
            `┃❍ *Failed:* ❌ ${failed}\n` +
            `╰══════════════════⊷`
        )
    }

    if (command === 'bcpv' || command === 'broadcastpv') {
        if (!text) return reply(
            `📢 *Private Broadcast Usage*\n\n` +
            `Send a DM to every user in the database:\n` +
            `_${prefix}bcpv <message>_`
        )

        const dbUsers = global.db?.data?.users || {}
        const users = Object.keys(dbUsers).filter(k => k.endsWith('@s.whatsapp.net'))

        if (users.length === 0) return reply('❌ No users in the database yet.')

        await reply(`📢 *Sending to ${users.length} users...*\n⏳ Please wait...`)

        let success = 0, failed = 0

        for (const jid of users) {
            try {
                await conn.sendMessage(jid, {
                    text: `📢 *BROADCAST*\n━━━━━━━━━━━━━━━━━━━━━\n\n${text}\n\n━━━━━━━━━━━━━━━━━━━━━\n_From: ${global.botname || 'ZYNEX-MD'}_`
                })
                success++
            } catch {
                failed++
            }
            await new Promise(r => setTimeout(r, 800))
        }

        return reply(
            `╭══〘 *PRIVATE BROADCAST DONE* 〙══⊷\n` +
            `┃❍ *Total Users:* ${users.length}\n` +
            `┃❍ *Sent:* ✅ ${success}\n` +
            `┃❍ *Failed:* ❌ ${failed}\n` +
            `╰══════════════════⊷`
        )
    }
}

eagleplug.help = ['broadcast <message>', 'bcpv <message>']
eagleplug.tags = ['owner']
eagleplug.command = ['broadcast', 'bc', 'bcpv', 'broadcastpv']

module.exports = eagleplug
