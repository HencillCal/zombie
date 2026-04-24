let eagleplug = async (m, { reply, sendBtn, text, prefix }) => {
    if (!text) return sendBtn(
        '⏳ Countdown',
        `╭──〘 *⏳ Countdown Timer* 〙──╮\n┃ Find out how many days until any event!\n┃\n┃ Usage: _${prefix}countdown DD MMM_\n┃ or: _${prefix}countdown DD MMM YYYY_\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}countdown 25 Dec`, text: '🎄 Days to Christmas' },
            { id: `${prefix}countdown 1 Jan`, text: '🎆 Days to New Year' },
            { id: `${prefix}countdown 14 Feb`, text: '💝 Days to Valentine\'s' },
        ],
        `${prefix}countdown DD MMM YYYY`
    )

    const now = new Date()
    let target = new Date(text.trim())

    if (isNaN(target.getTime())) return reply(`❌ Couldn't parse that date.\n\nTry: _${prefix}countdown 25 Dec_`)

    // If no year given or the date is in the past, auto-advance to next year
    if (target <= now) {
        target.setFullYear(now.getFullYear() + 1)
    }
    if (target <= now) {
        return reply('❌ That date is in the past. Please enter a future date.')
    }

    const diffMs = target - now
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

    const weeks = Math.floor(days / 7)
    const remDays = days % 7

    let urgency = ''
    if (days === 0) urgency = '🎉 *It\'s TODAY!*'
    else if (days <= 3) urgency = '🔥 *Very Soon!*'
    else if (days <= 7) urgency = '⏰ *This Week!*'
    else if (days <= 30) urgency = '📅 *This Month!*'
    else urgency = `📆 *${weeks} week${weeks !== 1 ? 's' : ''} and ${remDays} day${remDays !== 1 ? 's' : ''}*`

    const body =
        `╭──〘 *⏳ Countdown* 〙──╮\n` +
        `┃ 📅 *Event:* ${target.toDateString()}\n` +
        `┃\n` +
        `┃ ${urgency}\n` +
        `┃ 📆 *${days}* days away\n` +
        `┃ ⏰ *${days}d ${hours}h ${minutes}m* remaining\n` +
        `╰──────────────────────────────╯`

    return sendBtn('⏳ Countdown', body, [
        { id: `${prefix}countdown 25 Dec`, text: '🎄 Christmas' },
        { id: `${prefix}countdown 1 Jan`, text: '🎆 New Year' },
        { id: `${prefix}countdown 14 Feb`, text: '💝 Valentine\'s' },
    ], `${prefix}countdown DD MMM YYYY`)
}

eagleplug.command = ['countdown', 'daysuntil', 'daysto']
eagleplug.tags = ['tool']
eagleplug.help = ['countdown 25 Dec', 'daysuntil 1 Jan 2027']

module.exports = eagleplug
