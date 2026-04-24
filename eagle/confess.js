let eagleplug = async (m, { conn, reply, text, from, prefix, command, isOwner, m: msg }) => {

    if (command === 'confess') {
        if (!m.isGroup) return reply('❌ Confessions only work in groups.')
        if (!text) return reply(
            `🤫 *Anonymous Confession*\n\n` +
            `Send a message anonymously to this group:\n` +
            `_${prefix}confess <your message>_\n\n` +
            `Nobody will know it was you 🤫`
        )

        if (text.length > 500) return reply('❌ Confession too long (max 500 characters).')

        // Delete the original command so identity stays hidden
        try {
            await conn.sendMessage(from, {
                delete: { remoteJid: from, fromMe: false, id: m.key.id, participant: m.key.participant }
            })
        } catch {}

        const confessMsg =
            `🤫 *Anonymous Confession*\n` +
            `${'━'.repeat(28)}\n\n` +
            `"${text}"\n\n` +
            `${'━'.repeat(28)}\n` +
            `_Drop a reaction below if this resonates 👇_`

        await conn.sendMessage(from, { text: confessMsg })

    } else if (command === 'confessbox') {
        if (!isOwner && !m.isGroup) return reply('❌ Only usable in groups.')
        reply(
            `🤫 *Confession Box is OPEN*\n\n` +
            `Send your confession anonymously:\n` +
            `_${prefix}confess <your message>_\n\n` +
            `Your identity will be hidden from everyone, including admins.`
        )
    }
}

eagleplug.command = ['confess', 'confessbox']
eagleplug.tags = ['group']
eagleplug.help = ['confess <message>', 'confessbox']

module.exports = eagleplug
