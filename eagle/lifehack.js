const HACKS = [
    "🛁 Put your phone on airplane mode to charge it twice as fast.",
    "🥤 Wrap a wet paper towel around a drink and put it in the freezer — cold in 15 minutes!",
    "🧴 Put the shampoo bottle upside down when it's almost empty — gets every last drop.",
    "🔑 Keep a spare key in a tiny magnetic box under your car.",
    "📱 Use 'Do Not Disturb' mode while studying — you'll focus 3x better.",
    "💧 Drink a glass of water before every meal — you'll eat less and feel fuller.",
    "🧠 Write your to-do list the night before — wake up with a clear head.",
    "🎧 Listen to music without lyrics when studying — lyrics distract the language center of your brain.",
    "🛏️ Make your bed every morning — it creates a productive mindset for the whole day.",
    "📸 Take photos of things you borrow from people — you'll remember to return them.",
    "📧 Reply to emails immediately or schedule a time — if you leave it, you'll forget.",
    "🌙 Put your phone across the room at night — you'll actually wake up and move.",
    "🧊 Put ice cubes in your dryer with wrinkled clothes for 15 mins — wrinkles disappear.",
    "🍋 Microwave a lemon for 20 seconds before squeezing — you'll get twice the juice.",
    "📝 Use the 2-minute rule: if a task takes less than 2 minutes, do it now.",
    "🔋 Close apps running in the background — your phone battery will last way longer.",
    "💤 The 20-20-20 rule: every 20 mins, look at something 20 feet away for 20 seconds. Saves your eyes.",
    "🏃 Lay out your workout clothes the night before — removes the friction of going.",
    "🍕 Reheat pizza in a pan, not a microwave — crispy base every time.",
    "🧹 Clean as you go — a 5-minute tidy is easier than a 2-hour cleaning session.",
    "📅 Batch similar tasks together — answer all emails at once, make all calls at once.",
    "💡 Keep a notepad by your bed — write down ideas so you can actually sleep.",
    "🥦 Prep meals on Sunday — saves decision fatigue and money all week.",
    "📚 Read 10 pages every day — that's 3,650 pages or about 12 books a year.",
    "🧘 Take 3 deep breaths before a stressful situation — activates your calm nervous system.",
    "🔌 Label all your charger cables with a small bit of tape and a marker.",
    "💰 Automate your savings — set up an automatic transfer on payday so you never 'forget' to save.",
    "🗂️ Use the folder trick: if you pull something out, put it back before doing anything else.",
    "🎯 Set 1 non-negotiable task per day — everything else is a bonus.",
    "☕ Have your coffee 90 minutes after waking up — cortisol peaks early, caffeine hits better later.",
]

let eagleplug = async (m, { sendBtn, prefix }) => {
    const hack = HACKS[Math.floor(Math.random() * HACKS.length)]
    const body =
        `╭──〘 *💡 Life Hack* 〙──╮\n` +
        `┃ ${hack}\n` +
        `╰──────────────────────────────╯`

    return sendBtn('💡 Life Hack', body, [
        { id: `${prefix}lifehack`, text: '💡 Another Hack' },
        { id: `${prefix}wotd`, text: '📖 Word of the Day' },
        { id: `${prefix}dadjoke`, text: '😂 Dad Joke' },
    ], `${prefix}lifehack`)
}

eagleplug.command = ['lifehack', 'lhack', 'hack', 'protip']
eagleplug.tags = ['fun']
eagleplug.help = ['lifehack', 'lhack']

module.exports = eagleplug
