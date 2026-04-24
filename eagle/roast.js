const roasts = [
    "You're the reason they put instructions on shampoo bottles.",
    "I'd roast you, but my mama said I'm not allowed to burn trash.",
    "You have something on your chin... no, the third one.",
    "You're not stupid; you just have bad luck thinking.",
    "I'd call you a tool, but even tools are useful.",
    "You're like a cloud — when you disappear, it's a beautiful day.",
    "If laughter is the best medicine, your face must be curing diseases.",
    "You're the human version of a participation trophy.",
    "I've seen better comebacks in a boomerang.",
    "You're proof that evolution can go in reverse.",
    "Somewhere out there, a tree is producing oxygen for you. You owe it an apology.",
    "You're not the dumbest person in the world, but you better hope they don't die.",
    "I'd agree with you, but then we'd both be wrong.",
    "Your secrets are always safe with me. I never even listen when you tell me them.",
    "You have the right to remain silent because whatever you say will probably be stupid.",
    "If you were any more basic, you'd be pH 14.",
    "I would insult you, but you wouldn't get it anyway.",
    "You are like a software update — whenever I see you, I think 'Not now'.",
    "I'd roast you harder, but I don't want to burn something that's already a mess.",
    "You're not the worst person I've met, but you're definitely in the running.",
    "Your birth certificate is an apology letter from the hospital.",
    "I've met parking tickets with more appeal than you.",
    "If ignorance is bliss, you must be the happiest person alive.",
    "You have the energy of a damp sponge and the charisma of a broken umbrella.",
    "The trash gets picked up tomorrow. Be ready.",
    "I'd roast you, but you probably can't even handle medium heat.",
    "Some cause happiness wherever they go. You cause it whenever you go.",
    "You're like Monday — nobody wants you around.",
    "I thought of a great roast... then realized it would go over your head.",
    "Your Wi-Fi signal has more bars than your personality.",
]

let eagleplug = async (m, { conn, text, reply, sendBtn, prefix, isOwner, isAdmins }) => {
    const target = m.mentionedJid?.[0] || (m.quoted ? (m.quoted.sender || m.quoted.key?.participant) : null)
    const roast = roasts[Math.floor(Math.random() * roasts.length)]

    if (target) {
        await conn.sendMessage(m.chat, {
            text: `🔥 *Roasting @${target.split('@')[0]}*\n\n_${roast}_`,
            mentions: [target]
        }, { quoted: m })
    } else {
        return sendBtn(
            '🔥 Roast of the Day',
            `╭──〘 *🔥 Roast of the Day* 〙──╮\n┃ _${roast}_\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}roast`, text: '🔥 Another Roast' },
                { id: `${prefix}dadjoke`, text: '😂 Dad Joke Instead' },
                { id: `${prefix}221`, text: '🃏 Two Truths & a Lie' },
            ],
            `${prefix}roast @user to target someone`
        )
    }
}

eagleplug.command = ['roast']
eagleplug.tags = ['fun']
eagleplug.help = ['roast', 'roast @user']

module.exports = eagleplug
