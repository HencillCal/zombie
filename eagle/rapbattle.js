const LINES = [
    "Your bars are so weak, autocorrect keeps fixing them",
    "I spit fire, you spit decaf chamomile tea",
    "Your flow's so slow it needs a loading screen",
    "I cook beats while you still reading the recipe",
    "You call that a verse? My grocery list hits harder",
    "I've seen better rhythm in a broken clock",
    "Your rhymes are so basic they came pre-installed on a budget phone",
    "When you dropped your mixtape, the WiFi disconnected in protest",
    "I'm the whole library and you still can't read",
    "You're a one-hit wonder, emphasis on wonder because nobody's sure it happened",
    "My lyrics got more layers than your winter fit",
    "You rap about drip but you're still loading",
    "I hit different, you just hit different walls",
    "Your flow's got less bars than a countryside with no signal",
    "I'm the main character and you're buffering in the background",
    "You peaked in rehearsal and even that was mid",
    "I'm trending, you're just a throwback nobody threw back",
    "Your verse ended before the beat even warmed up",
    "I'm writing history, you're writing apology texts",
    "They said name someone wack — bro your name autocompleted",
]

const shuffle = arr => [...arr].sort(() => Math.random() - 0.5)

let eagleplug = async (m, { conn, reply, sender, pushname, participants }) => {
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid || []
    const opponent = mentioned[0] || (m.quoted ? (m.quoted.sender || m.quoted.key?.participant) : null)

    if (!opponent) return reply(`🎤 *Rap Battle*\n\nTag or reply to someone to start a battle!\n\nExample: _.rap @username_`)

    const senderName = pushname || sender.split('@')[0]
    const opponentName = participants?.find(p => p.id === opponent)?.name || opponent.split('@')[0]

    const pool = shuffle(LINES)
    const round1 = pool.slice(0, 3)
    const round2 = pool.slice(3, 6)

    const msg =
        `🎤 *RAP BATTLE*\n` +
        `*${senderName}* vs *${opponentName}*\n` +
        `${'━'.repeat(28)}\n\n` +
        `🔥 *Round 1 — ${senderName}:*\n` +
        round1.map((l, i) => `${i + 1}. ${l}`).join('\n') +
        `\n\n💀 *Round 2 — ${opponentName} fires back:*\n` +
        round2.map((l, i) => `${i + 1}. ${l}`).join('\n') +
        `\n\n${'━'.repeat(28)}\n` +
        `🏆 *Who won? Drop a 🔥 or 💀 to vote!*`

    await conn.sendMessage(m.chat, {
        text: msg,
        contextInfo: { mentionedJid: [sender, opponent] }
    }, { quoted: m })
}

eagleplug.command = ['rap', 'rapbattle', 'battle']
eagleplug.tags = ['fun']
eagleplug.help = ['rap @user']

module.exports = eagleplug
