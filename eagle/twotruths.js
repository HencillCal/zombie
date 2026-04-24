const SETS = [
    { truths: ["I was born in a hospital named after a saint.", "I have visited at least 5 countries in my life."], lie: "I can speak 4 languages fluently." },
    { truths: ["I once ate an entire pizza by myself in one sitting.", "I have a scar from a childhood accident."], lie: "I swam with dolphins in the wild." },
    { truths: ["I've read more than 50 books in a single year.", "I once went 3 days without sleep during exams."], lie: "I appeared in a TV commercial when I was 12." },
    { truths: ["I can solve a Rubik's cube in under 2 minutes.", "I've never broken a bone in my body."], lie: "I once shook hands with the president of my country." },
    { truths: ["I have a birthmark shaped like a country.", "I've been caught in a thunderstorm in the middle of a field."], lie: "I once won a regional cooking competition." },
    { truths: ["I know how to ride a horse.", "I've slept in a tent on a mountain before."], lie: "I was once on the front page of a newspaper." },
    { truths: ["I've cried at an animated movie.", "I've accidentally called a teacher 'mum' in front of the class."], lie: "I once found money inside an old library book." },
    { truths: ["I have eaten something I couldn't identify.", "I've woken up laughing from a dream."], lie: "I once ran a half-marathon without training." },
    { truths: ["I collect something unusual.", "I know someone who has appeared on TV."], lie: "I once won a bet against a professional athlete." },
    { truths: ["I've been in a flash mob.", "I can juggle 3 objects at the same time."], lie: "I once mistakenly boarded the wrong flight and made it to another country." },
]

let eagleplug = async (m, { sendBtn, prefix }) => {
    const set = SETS[Math.floor(Math.random() * SETS.length)]
    const lieIdx = Math.floor(Math.random() * 3)
    let all = [...set.truths, set.lie]
    // Shuffle lie into position
    const shuffled = [...set.truths]
    shuffled.splice(lieIdx, 0, set.lie)

    const optList = shuffled.map((s, i) => `┃ ${i + 1}. ${s}`).join('\n')

    const body =
        `╭──〘 *🃏 Two Truths & One Lie* 〙──╮\n` +
        `┃ Guess which statement is the LIE!\n` +
        `┃\n` +
        `${optList}\n` +
        `┃\n` +
        `┃ _Tap to reveal the answer!_\n` +
        `╰──────────────────────────────╯`

    const answer = set.lie

    return sendBtn(
        '🃏 Two Truths & One Lie',
        body,
        [
            { id: `${prefix}reveal${lieIdx + 1} ${answer}`, text: `${lieIdx + 1} is the Lie 🤔` },
            { id: `${prefix}221`, text: '🔄 New Round' },
        ],
        `${prefix}221`
    )
}

eagleplug.command = ['221', 'twotruths', 'ttal', 'twotruths1lie']
eagleplug.tags = ['fun']
eagleplug.help = ['221', 'twotruths']

module.exports = eagleplug
