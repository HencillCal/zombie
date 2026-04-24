let eagleplug = async (m, { conn, reply, sendBtn, text, prefix, command, isAdmins, isOwner }) => {
    if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ This command is for groups only.')

    if (command === 'poll') {
        if (!text) return sendBtn(
            '📊 Create a Poll',
            `╭──〘 *📊 Poll Creator* 〙──╮\n┃ Create a native WhatsApp poll!\n┃\n┃ *Usage:*\n┃ _${prefix}poll Question | Opt1 | Opt2 | Opt3_\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}poll Best pet? | Cat | Dog | Fish`, text: '📊 Example Poll' },
                { id: `${prefix}poll Best language? | JavaScript | Python | Rust`, text: '💻 Dev Poll' },
            ],
            `${prefix}poll <question> | <option1> | <option2>`
        )

        const parts = text.split('|').map(p => p.trim()).filter(Boolean)
        if (parts.length < 3) return reply(`❌ Need a question and at least 2 options separated by |\n\nExample: _${prefix}poll Best pet? | Cat | Dog | Fish_`)
        if (parts.length > 13) return reply('❌ Maximum 12 options allowed.')

        const [question, ...options] = parts

        try {
            await conn.sendMessage(m.chat, {
                poll: { name: question, values: options, selectableCount: 1 }
            }, { quoted: m })
        } catch (err) {
            console.error('[poll.js]', err)
            return reply(global.mess?.error || '❌ Failed to create poll. Try again.')
        }
        return
    }

    if (command === 'pollresults') {
        return reply('📊 *Poll Results*\n\nWhatsApp native polls show live results directly in the poll message — tap the poll above to see votes!')
    }

    if (command === 'endpoll') {
        if (!isAdmins && !isOwner) return reply('❌ Only admins can end polls.')
        return reply('⚠️ To end a native WhatsApp poll, long-press the poll message and select *Close Poll*.')
    }
}

eagleplug.help = ['poll Question | Opt1 | Opt2', 'pollresults', 'endpoll']
eagleplug.tags = ['group']
eagleplug.command = ['poll', 'pollresults', 'endpoll']

module.exports = eagleplug
