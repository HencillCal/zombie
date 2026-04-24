let eagleplug = async (m, { reply, sendBtn, text, prefix }) => {
    if (!text) return sendBtn(
        '📅 Age Calculator',
        `╭──〘 *📅 Age Calculator* 〙──╮\n┃ Find your exact age!\n┃\n┃ Usage: _${prefix}age DD MMM YYYY_\n┃ Example: _${prefix}age 15 Jan 1999_\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}age 1 Jan 2000`, text: '📅 Example: Jan 1 2000' },
            { id: `${prefix}birthday`, text: '🎂 Set Birthday' },
        ],
        `${prefix}age DD MMM YYYY`
    )

    const parsed = new Date(text.trim())
    if (isNaN(parsed.getTime())) return reply(`❌ Couldn't parse that date.\n\nTry: _${prefix}age 15 Jan 1999_`)

    const now = new Date()
    if (parsed > now) return reply('❌ Date is in the future. Please enter your birth date.')

    let years = now.getFullYear() - parsed.getFullYear()
    let months = now.getMonth() - parsed.getMonth()
    let days = now.getDate() - parsed.getDate()

    if (days < 0) {
        months--
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0)
        days += prevMonth.getDate()
    }
    if (months < 0) {
        years--
        months += 12
    }

    const totalDays = Math.floor((now - parsed) / (1000 * 60 * 60 * 24))
    const totalWeeks = Math.floor(totalDays / 7)
    const totalHours = totalDays * 24

    const nextBday = new Date(now.getFullYear(), parsed.getMonth(), parsed.getDate())
    if (nextBday < now) nextBday.setFullYear(now.getFullYear() + 1)
    const daysUntilBday = Math.floor((nextBday - now) / (1000 * 60 * 60 * 24))

    const body =
        `╭──〘 *📅 Age Calculator* 〙──╮\n` +
        `┃ 🎂 *Born:* ${parsed.toDateString()}\n` +
        `┃\n` +
        `┃ 🔢 *Age:* ${years} yrs, ${months} mo, ${days} days\n` +
        `┃ 📆 *Total Days:* ${totalDays.toLocaleString()}\n` +
        `┃ 📅 *Total Weeks:* ${totalWeeks.toLocaleString()}\n` +
        `┃ ⏰ *Total Hours:* ${totalHours.toLocaleString()}\n` +
        `┃\n` +
        `┃ 🎉 *Next Birthday:* in ${daysUntilBday} days\n` +
        `╰──────────────────────────────╯`

    return sendBtn('📅 Your Age', body, [
        { id: `${prefix}countdown ${nextBday.getDate()} ${nextBday.toLocaleString('en', { month: 'short' })}`, text: '🎂 Countdown to Birthday' },
        { id: `${prefix}setbirthday ${text.trim()}`, text: '💾 Save as Birthday' },
    ], `${prefix}age DD MMM YYYY`)
}

eagleplug.command = ['age', 'agecalc', 'howold', 'myage']
eagleplug.tags = ['tool']
eagleplug.help = ['age 15 Jan 1999', 'agecalc 01/15/2000']

module.exports = eagleplug
