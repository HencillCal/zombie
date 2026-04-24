global._activeRiddles = global._activeRiddles || {}

const RIDDLES = [
    { q: "I speak without a mouth and hear without ears. I have no body, but I come alive with the wind. What am I?", a: "An echo" },
    { q: "The more you take, the more you leave behind. What am I?", a: "Footsteps" },
    { q: "I have cities but no houses, mountains but no trees, and water but no fish. What am I?", a: "A map" },
    { q: "What has keys but no locks, space but no room, and you can enter but can't go inside?", a: "A keyboard" },
    { q: "I'm light as a feather, but even the strongest person can't hold me for more than a few minutes. What am I?", a: "Breath" },
    { q: "The more you have of me, the less you see. What am I?", a: "Darkness" },
    { q: "I have hands but can't clap. What am I?", a: "A clock" },
    { q: "What comes once in a minute, twice in a moment, but never in a thousand years?", a: "The letter M" },
    { q: "I'm always in front of you but can't be seen. What am I?", a: "The future" },
    { q: "The more you take away from me, the bigger I get. What am I?", a: "A hole" },
    { q: "What has teeth but can't bite?", a: "A comb" },
    { q: "I run but never walk, have a mouth but never talk, have a head but never weep, have a bed but never sleep. What am I?", a: "A river" },
    { q: "What can travel around the world while staying in a corner?", a: "A stamp" },
    { q: "I have a head, a tail, am brown, and have no legs. What am I?", a: "A penny" },
    { q: "What goes up but never comes down?", a: "Your age" },
    { q: "I'm not alive, but I grow; I don't have lungs, but I need air; I don't have a mouth, but water kills me. What am I?", a: "Fire" },
    { q: "What has four legs in the morning, two legs at noon, and three legs in the evening?", a: "A human (baby, adult, elderly with cane)" },
    { q: "What can you catch but not throw?", a: "A cold" },
    { q: "I have no life, but I can die. What am I?", a: "A battery" },
    { q: "What is always coming but never arrives?", a: "Tomorrow" },
]

let eagleplug = async (m, { reply, sendBtn, text, command, from, prefix }) => {
    if (command === 'riddleanswer' || command === 'ra') {
        const active = global._activeRiddles[from]
        if (!active) return reply('❌ No active riddle in this chat. Start one with _' + prefix + 'riddle_')
        const answer = active.answer
        delete global._activeRiddles[from]
        return sendBtn(
            '🧠 Riddle Answer',
            `╭──〘 *🧠 Riddle Revealed!* 〙──╮\n┃ ❓ *Q:* ${active.question}\n┃\n┃ ✅ *Answer:* ${answer}\n╰──────────────────────────────╯`,
            [
                { id: `${prefix}riddle`, text: '🎲 Next Riddle' },
                { id: `${prefix}trivia`, text: '🧠 Try Trivia' },
            ],
            `${prefix}riddle | ${prefix}ra`
        )
    }

    const riddle = RIDDLES[Math.floor(Math.random() * RIDDLES.length)]
    global._activeRiddles[from] = { question: riddle.q, answer: riddle.a, time: Date.now() }

    // Auto-clear after 5 minutes
    setTimeout(() => { if (global._activeRiddles[from]?.time === global._activeRiddles[from]?.time) delete global._activeRiddles[from] }, 5 * 60 * 1000)

    return sendBtn(
        '🧠 Riddle Time!',
        `╭──〘 *🧠 Riddle* 〙──╮\n┃ ❓ ${riddle.q}\n┃\n┃ _Think carefully and reply your answer!_\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}riddleanswer`, text: '💡 Reveal Answer' },
            { id: `${prefix}riddle`, text: '🎲 New Riddle' },
        ],
        `${prefix}ra to reveal | ${prefix}riddle for new`
    )
}

eagleplug.command = ['riddle', 'riddleanswer', 'ra']
eagleplug.tags = ['game']
eagleplug.help = ['riddle', 'ra (reveal answer)']

module.exports = eagleplug
