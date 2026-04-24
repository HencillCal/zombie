const TWISTERS = [
    "She sells seashells by the seashore. The shells she sells are seashells, I'm sure.",
    "Peter Piper picked a peck of pickled peppers. Where's the peck of pickled peppers Peter Piper picked?",
    "How much wood would a woodchuck chuck if a woodchuck could chuck wood?",
    "Red lorry, yellow lorry. Red lorry, yellow lorry. Red lorry, yellow lorry.",
    "I scream, you scream, we all scream for ice cream!",
    "Fuzzy Wuzzy was a bear. Fuzzy Wuzzy had no hair. Fuzzy Wuzzy wasn't very fuzzy, was he?",
    "A proper copper coffee pot. A proper copper coffee pot. A proper copper coffee pot.",
    "Six sleek swans swam swiftly southwards.",
    "Toy boat. Toy boat. Toy boat. (Try saying it 5x fast!)",
    "Unique New York. Unique New York. You know you need unique New York.",
    "The thirty-three thieves thought that they thrilled the throne throughout Thursday.",
    "I wish to wash my Irish wristwatch.",
    "Can you can a can as a canner can can a can?",
    "Whether the weather be cold, or whether the weather be hot, we'll weather the weather, whatever the weather, whether we like it or not!",
    "A big black bear sat on a big black bug.",
    "Rubber baby buggy bumpers. Rubber baby buggy bumpers.",
    "Fresh French fried fish, fresh French fried fish, fresh French fried fish.",
    "Lesser leather never weathered wetter weather better.",
    "How can a clam cram in a clean cream can?",
    "If a dog chews shoes, whose shoes does he choose?",
    "I saw Susie sitting in a shoeshine shop. Where she sits she shines, and where she shines she sits.",
    "Betty Botter bought some butter. But the butter Betty bought was bitter.",
    "Six sick hicks nick six slick bricks with picks and sticks.",
    "Of all the felt I ever felt, I never felt a piece of felt which felt as fine as that felt felt, when first I felt that felt hat's felt.",
]

let eagleplug = async (m, { sendBtn, prefix }) => {
    const twister = TWISTERS[Math.floor(Math.random() * TWISTERS.length)]

    return sendBtn(
        '👅 Tongue Twister',
        `╭──〘 *👅 Tongue Twister* 〙──╮\n┃ Say this 3 times fast!\n┃\n┃ _${twister}_\n╰──────────────────────────────╯`,
        [
            { id: `${prefix}twist`, text: '👅 Another One' },
            { id: `${prefix}dadjoke`, text: '😂 Dad Joke Instead' },
        ],
        `${prefix}twist`
    )
}

eagleplug.command = ['twist', 'tonguetwister', 'tonguetwist']
eagleplug.tags = ['fun']
eagleplug.help = ['twist', 'tonguetwister']

module.exports = eagleplug
