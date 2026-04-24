let eagleplug = async (m, { reply, sendBtn, from, prefix, conn, participants }) => {
    if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ This command is for groups only.')

    const db = global.db.data
    const chat = db.chats?.[from] || {}
    const users = db.users || {}

    // Group metadata
    let groupMeta
    try { groupMeta = await conn.groupMetadata(from) } catch (_) { groupMeta = null }

    const totalMembers = groupMeta?.participants?.length || participants?.length || 0
    const admins = (groupMeta?.participants || participants || []).filter(p => p.admin).length

    // Per-member stats from db
    const groupUsers = (groupMeta?.participants || participants || []).map(p => {
        const jid = p.id || p
        return { jid, data: users[jid] || {} }
    })

    const withBirthdays = groupUsers.filter(u => u.data.birthday).length
    const withWarnings = groupUsers.filter(u => (u.data.warn || 0) > 0).length
    const totalXP = groupUsers.reduce((sum, u) => sum + (u.data.exp || 0), 0)
    const avgLevel = groupUsers.length > 0
        ? (groupUsers.reduce((sum, u) => sum + (u.data.level || 1), 0) / groupUsers.length).toFixed(1)
        : '1.0'

    // Top member by XP in this group
    const sorted = groupUsers.filter(u => u.data.exp > 0).sort((a, b) => (b.data.exp || 0) - (a.data.exp || 0))
    const topMember = sorted[0]
    const topStr = topMember
        ? `@${topMember.jid.split('@')[0]} (Lv ${topMember.data.level || 1})`
        : 'No data yet'

    // Chat settings
    const filterOn = chat.antibadword ? '🟢 ON' : '🔴 OFF'
    const antilinkOn = chat.antilink ? '🟢 ON' : '🔴 OFF'
    const notesCount = Object.keys(chat.notes || {}).length
    const badwordsCount = (chat.badwords || []).length

    const body =
        `╭──〘 *📊 Group Stats* 〙──╮\n` +
        `┃ 👥 *Members:* ${totalMembers}\n` +
        `┃ 🛡 *Admins:* ${admins}\n` +
        `┃\n` +
        `┃ 📈 *Total Group XP:* ${totalXP.toLocaleString()}\n` +
        `┃ 🏆 *Avg Level:* ${avgLevel}\n` +
        `┃ 🥇 *Top Member:* ${topStr}\n` +
        `┃\n` +
        `┃ 🎂 *Birthdays Saved:* ${withBirthdays}\n` +
        `┃ ⚠️ *Warned Users:* ${withWarnings}\n` +
        `┃\n` +
        `┃ 📝 *Group Notes:* ${notesCount}\n` +
        `┃ 🚫 *Bad Words:* ${badwordsCount}\n` +
        `┃ 🔗 *Anti-Link:* ${antilinkOn}\n` +
        `┃ 🤬 *Bad Word Filter:* ${filterOn}\n` +
        `╰──────────────────────────────╯`

    const mentions = topMember ? [topMember.jid] : []

    try {
        await conn.sendMessage(from, { text: body, mentions }, { quoted: m })
    } catch (_) {
        reply(body)
    }
}

eagleplug.command = ['gcstats', 'groupstats', 'gstats']
eagleplug.tags = ['group']
eagleplug.help = ['gcstats', 'groupstats']

module.exports = eagleplug
