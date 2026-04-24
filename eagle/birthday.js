const fs = require('fs')
const moment = require('moment-timezone')

function getBirthdays() {
    return global.db?.data?.users || {}
}

let eagleplug = async (m, { conn, reply, sendBtn, text, command, sender, pushname, prefix, from, isOwner, participants }) => {

    if (command === 'setbirthday') {
        if (!text) return sendBtn(
            '🎂 Set Birthday',
            `╭──〘 *🎂 Birthday Tracker* 〙──╮\n┃ Save your birthday so the bot can wish you!\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}setbirthday 25 Dec`, text: '📅 Example: 25 Dec' },
                { id: `${prefix}upcomingbirthdays`, text: '🎉 Upcoming Birthdays' },
            ],
            `${prefix}setbirthday DD MMM`
        )

        const parsed = moment(text, ['DD MMM', 'D MMM', 'DD MMMM', 'D MMMM'], true)
        if (!parsed.isValid()) return reply(`❌ Invalid date format.\n\nUse: _${prefix}setbirthday 15 Jan_`)

        const bdayStr = parsed.format('MM-DD')
        if (!global.db.data.users[sender]) global.db.data.users[sender] = {}
        global.db.data.users[sender].birthday = bdayStr
        global.db.data.users[sender].birthdayName = pushname

        await global.db.write()
        return sendBtn(
            '🎂 Birthday Set!',
            `╭──〘 *🎂 Birthday Set!* 〙──╮\n┃ 👤 *Name:* ${pushname}\n┃ 📅 *Date:* ${parsed.format('D MMMM')}\n┃\n┃ _I'll wish you on your special day!_ 🎉\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}upcomingbirthdays`, text: '🎉 Upcoming Birthdays' },
                { id: `${prefix}birthday`, text: '🎂 Check My Birthday' },
            ],
            `${prefix}setbirthday DD MMM`
        )

    } else if (command === 'birthday' || command === 'checkbirthday') {
        const target = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
            || (m.quoted ? (m.quoted.sender || m.quoted.key?.participant) : sender)

        const userData = global.db?.data?.users?.[target]
        if (!userData?.birthday) return reply(
            target === sender
                ? `❌ You haven't set your birthday yet.\nUse _${prefix}setbirthday DD MMM_`
                : `❌ That user hasn't set their birthday.`
        )

        const [mm, dd] = userData.birthday.split('-')
        const bday = moment(`${dd} ${mm}`, 'DD MM')
        const now = moment()
        const thisYear = moment(`${now.year()}-${mm}-${dd}`, 'YYYY-MM-DD')
        if (thisYear.isBefore(now, 'day')) thisYear.add(1, 'year')

        const daysLeft = thisYear.diff(now, 'days')

        reply(
            `🎂 *Birthday Info*\n\n` +
            `👤 *Name:* ${userData.birthdayName || target.split('@')[0]}\n` +
            `📅 *Birthday:* ${bday.format('D MMMM')}\n` +
            `⏳ *Days until:* ${daysLeft === 0 ? '🎉 Today!!' : daysLeft + ' days'}`
        )

    } else if (command === 'upcomingbirthdays' || command === 'bdays') {
        const users = global.db?.data?.users || {}
        const now = moment()

        const upcoming = Object.entries(users)
            .filter(([, u]) => u.birthday)
            .map(([jid, u]) => {
                const [mm, dd] = u.birthday.split('-')
                const next = moment(`${now.year()}-${mm}-${dd}`, 'YYYY-MM-DD')
                if (next.isBefore(now, 'day')) next.add(1, 'year')
                return { jid, name: u.birthdayName || jid.split('@')[0], date: u.birthday, daysLeft: next.diff(now, 'days'), next }
            })
            .sort((a, b) => a.daysLeft - b.daysLeft)
            .slice(0, 10)

        if (upcoming.length === 0) return reply('❌ No birthdays recorded yet.\n\nSet yours: _' + prefix + 'setbirthday DD MMM_')

        let msg = `╭──〘 *🎂 Upcoming Birthdays* 〙──╮\n`
        upcoming.forEach((u, i) => {
            const [mm, dd] = u.date.split('-')
            const formatted = moment(`${dd} ${mm}`, 'DD MM').format('D MMMM')
            msg += `┃ ${i + 1}. *${u.name}* — ${formatted} (${u.daysLeft === 0 ? '🎉 Today!' : 'in ' + u.daysLeft + ' days'})\n`
        })
        msg += `╰──────────────────────────────╯`

        return sendBtn(
            '🎂 Upcoming Birthdays',
            msg,
            [
                { id: `${prefix}upcomingbirthdays`, text: '🔄 Refresh' },
                { id: `${prefix}setbirthday`, text: '🎂 Set My Birthday' },
            ],
            `${prefix}upcomingbirthdays`
        )
    }
}

eagleplug.command = ['setbirthday', 'birthday', 'checkbirthday', 'upcomingbirthdays', 'bdays']
eagleplug.tags = ['group']
eagleplug.help = ['setbirthday DD MMM', 'birthday @user', 'upcomingbirthdays']

module.exports = eagleplug
