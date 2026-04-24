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
    "You are like a software update — whenever I see you, I think 'Not now'."
];

let eagleplug = async (m, { conn, text, reply, isOwner, isAdmins }) => {
    let target = m.mentionedJid[0] || (m.quoted ? m.quoted.sender : null);
    let roast = roasts[Math.floor(Math.random() * roasts.length)];

    if (target) {
        await conn.sendMessage(m.chat, {
            text: `🔥 *Roasting @${target.split('@')[0]}*\n\n_${roast}_`,
            mentions: [target]
        }, { quoted: m });
    } else {
        await conn.sendMessage(m.chat, {
            text: `🔥 *Roast of the day:*\n\n_${roast}_`
        }, { quoted: m });
    }
};

eagleplug.command = ['roast'];
eagleplug.tags = ['fun'];
eagleplug.help = ['roast @user'];

module.exports = eagleplug;
