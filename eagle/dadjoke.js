const axios = require('axios')

const FALLBACK = [
    "Why don't scientists trust atoms? Because they make up everything!",
    "I'm reading a book about anti-gravity. It's impossible to put down!",
    "Did you hear about the mathematician who's afraid of negative numbers? He'll stop at nothing to avoid them.",
    "Why did the scarecrow win an award? Because he was outstanding in his field!",
    "I told my wife she was drawing her eyebrows too high. She looked surprised.",
    "What do you call fake spaghetti? An impasta!",
    "Why do cows wear bells? Because their horns don't work!",
    "I used to hate facial hair, but then it grew on me.",
    "What's a skeleton's least favourite room? The living room.",
    "Why can't you give Elsa a balloon? Because she'll let it go.",
    "I'm on a seafood diet. Every time I see food, I eat it.",
    "Why did the golfer bring extra pants? In case he got a hole in one.",
    "What do you call a lazy kangaroo? A pouch potato.",
    "I told my doctor I broke my arm in two places. He told me to stop going to those places.",
]

let eagleplug = async (m, { sendBtn, prefix }) => {
    let joke = FALLBACK[Math.floor(Math.random() * FALLBACK.length)]

    try {
        const res = await axios.get('https://icanhazdadjoke.com/', {
            headers: { 'Accept': 'application/json', 'User-Agent': 'ZynexMD-Bot' },
            timeout: 5000
        })
        if (res.data?.joke) joke = res.data.joke
    } catch (_) {}

    const body =
        `╭──〘 *😂 Dad Joke* 〙──╮\n` +
        `┃ ${joke}\n` +
        `╰──────────────────────────────╯`

    return sendBtn('😂 Dad Joke', body, [
        { id: `${prefix}dadjoke`, text: '😂 Another One' },
        { id: `${prefix}joke`, text: '🤣 Regular Joke' },
        { id: `${prefix}twist`, text: '👅 Tongue Twister' },
    ], `${prefix}dadjoke`)
}

eagleplug.command = ['dadjoke', 'dj', 'papaduke']
eagleplug.tags = ['fun']
eagleplug.help = ['dadjoke', 'dj']

module.exports = eagleplug
