let eagleplug = async (m, { reply, sendBtn, text, command, from, prefix, isAdmins, isOwner }) => {
    if (!m.isGroup) return reply(global.mess?.OnlyGrup || '❌ This command is for groups only.')
    if (!isAdmins && !isOwner) return reply('❌ Only admins can manage the bad word filter.')

    const chats = global.db.data.chats
    if (!chats[from]) chats[from] = {}
    const chat = chats[from]
    if (!('antibadword' in chat)) chat.antibadword = false
    if (!('badwords' in chat) || !Array.isArray(chat.badwords)) chat.badwords = []

    if (command === 'badwords' || command === 'badword') {
        const arg = text?.trim().toLowerCase()

        if (arg === 'on' || arg === 'enable') {
            chat.antibadword = true
            await global.db.write()
            return sendBtn(
                '🚫 Bad Word Filter ON',
                `╭──〘 *🚫 Bad Word Filter* 〙──╮\n┃ ✅ *Status:* ENABLED\n┃ 📝 *Words:* ${chat.badwords.length} word${chat.badwords.length !== 1 ? 's' : ''} blocked\n┃\n┃ Messages with banned words will be auto-deleted.\n╰──────────────────────────────╯`,
                [
                    { id: `${prefix}listwords`, text: '📋 View Word List' },
                    { id: `${prefix}addword badword`, text: '➕ Add Word' },
                    { id: `${prefix}badwords off`, text: '🔕 Disable Filter' },
                ],
                `${prefix}addword <word> to add`
            )
        }

        if (arg === 'off' || arg === 'disable') {
            chat.antibadword = false
            await global.db.write()
            return reply('✅ Bad word filter *disabled*.')
        }

        const status = chat.antibadword ? '🟢 ENABLED' : '🔴 DISABLED'
        return sendBtn(
            '🚫 Bad Word Filter',
            `╭──〘 *🚫 Bad Word Filter* 〙──╮\n┃ 📡 *Status:* ${status}\n┃ 📝 *Words blocked:* ${chat.badwords.length}\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}badwords on`, text: '🟢 Enable' },
                { id: `${prefix}badwords off`, text: '🔴 Disable' },
                { id: `${prefix}listwords`, text: '📋 View Words' },
            ],
            `${prefix}addword <word>`
        )
    }

    if (command === 'addword') {
        const word = text?.trim().toLowerCase()
        if (!word) return reply(`❌ Usage: _${prefix}addword <word>_`)
        if (chat.badwords.includes(word)) return reply(`⚠️ *"${word}"* is already in the bad word list.`)
        chat.badwords.push(word)
        await global.db.write()
        return reply(`✅ *"${word}"* added to bad word list. (${chat.badwords.length} total)`)
    }

    if (command === 'removeword' || command === 'rmword') {
        const word = text?.trim().toLowerCase()
        if (!word) return reply(`❌ Usage: _${prefix}removeword <word>_`)
        const idx = chat.badwords.indexOf(word)
        if (idx === -1) return reply(`❌ *"${word}"* is not in the bad word list.`)
        chat.badwords.splice(idx, 1)
        await global.db.write()
        return reply(`✅ *"${word}"* removed from bad word list.`)
    }

    if (command === 'listwords') {
        if (chat.badwords.length === 0) return sendBtn(
            '📋 Bad Word List',
            `╭──〘 *📋 Bad Word List* 〙──╮\n┃ No words added yet.\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}addword example`, text: '➕ Add Example Word' },
                { id: `${prefix}badwords on`, text: '🟢 Enable Filter' },
            ],
            `${prefix}addword <word>`
        )
        const list = chat.badwords.map((w, i) => `┃ ${i + 1}. ||${w}||`).join('\n')
        return sendBtn(
            `📋 Bad Word List (${chat.badwords.length})`,
            `╭──〘 *📋 Bad Word List* 〙──╮\n${list}\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}clearwords`, text: '🗑 Clear All Words' },
                { id: `${prefix}badwords ${chat.antibadword ? 'off' : 'on'}`, text: chat.antibadword ? '🔴 Disable Filter' : '🟢 Enable Filter' },
            ],
            `${prefix}removeword <word>`
        )
    }

    if (command === 'clearwords') {
        chat.badwords = []
        await global.db.write()
        return reply('🗑 *All bad words cleared!*')
    }
}

eagleplug.command = ['badwords', 'badword', 'addword', 'removeword', 'rmword', 'listwords', 'clearwords']
eagleplug.tags = ['group']
eagleplug.help = ['badwords on/off', 'addword <word>', 'removeword <word>', 'listwords', 'clearwords']

module.exports = eagleplug
