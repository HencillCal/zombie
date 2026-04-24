let eagleplug = async (m, { reply, sendBtn, text, command, from, prefix, isAdmins, isOwner }) => {
    const chats = global.db.data.chats
    if (!chats[from]) chats[from] = {}
    if (!chats[from].notes) chats[from].notes = {}
    const notes = chats[from].notes

    if (command === 'savenote') {
        if (!isAdmins && !isOwner) return reply('❌ Only admins can save notes.')
        if (!text) return reply(`❌ Usage: _${prefix}savenote <key> <text>_\n\nExample: _${prefix}savenote rules No spam, be respectful_`)
        const parts = text.trim().split(' ')
        if (parts.length < 2) return reply(`❌ Need a key and note text.\n\nExample: _${prefix}savenote welcome Welcome to the group!_`)
        const key = parts[0].toLowerCase()
        const value = parts.slice(1).join(' ')
        notes[key] = value
        await global.db.write()
        return sendBtn(
            '📝 Note Saved',
            `╭──〘 *📝 Note Saved* 〙──╮\n┃ 🔑 *Key:* ${key}\n┃ 📄 *Note:* ${value}\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}getnote ${key}`, text: `📋 Get "${key}"` },
                { id: `${prefix}listnotes`, text: '📋 List All Notes' },
            ],
            `${prefix}getnote ${key}`
        )
    }

    if (command === 'getnote' || command === 'note') {
        if (!text) return reply(`❌ Usage: _${prefix}getnote <key>_\nSee all notes: _${prefix}listnotes_`)
        const key = text.trim().toLowerCase()
        const note = notes[key]
        if (!note) return reply(`❌ No note with key *"${key}"*.\n\nSee all: _${prefix}listnotes_`)
        return sendBtn(
            `📋 ${key}`,
            `╭──〘 *📋 Note: ${key}* 〙──╮\n┃ ${note}\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}listnotes`, text: '📋 All Notes' },
                { id: `${prefix}deletenote ${key}`, text: `🗑 Delete "${key}"` },
            ],
            `${prefix}getnote <key>`
        )
    }

    if (command === 'deletenote' || command === 'delnote') {
        if (!isAdmins && !isOwner) return reply('❌ Only admins can delete notes.')
        if (!text) return reply(`❌ Usage: _${prefix}deletenote <key>_`)
        const key = text.trim().toLowerCase()
        if (!notes[key]) return reply(`❌ No note with key *"${key}"*.`)
        delete notes[key]
        await global.db.write()
        return reply(`🗑 *Note deleted:* ${key}`)
    }

    if (command === 'listnotes' || command === 'notes') {
        const keys = Object.keys(notes)
        if (keys.length === 0) return sendBtn(
            '📋 Group Notes',
            `╭──〘 *📋 Group Notes* 〙──╮\n┃ No notes saved yet.\n╰──────────────────────────────╯`,
            [{ id: `${prefix}savenote rules No spam!`, text: '📝 Save Example Note' }],
            `${prefix}savenote <key> <text>`
        )
        const list = keys.map((k, i) => `┃ ${i + 1}. *${k}*`).join('\n')
        const btns = keys.slice(0, 5).map(k => ({ id: `${prefix}getnote ${k}`, text: `📋 ${k}` }))
        return sendBtn(
            '📋 Group Notes',
            `╭──〘 *📋 Group Notes (${keys.length})* 〙──╮\n${list}\n╰──────────────────────────────╯`,
            btns,
            `${prefix}getnote <key>`
        )
    }
}

eagleplug.command = ['savenote', 'getnote', 'note', 'deletenote', 'delnote', 'listnotes', 'notes']
eagleplug.tags = ['group']
eagleplug.help = ['savenote key text', 'getnote key', 'listnotes', 'deletenote key']

module.exports = eagleplug
