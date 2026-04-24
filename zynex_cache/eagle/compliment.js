const compliments = [
  "You're like sunshine on a rainy day! ☀️",
  "Your smile could light up the whole city! 😊",
  "You have the best laugh I've ever heard! 😄",
  "You're more fun than bubble wrap! 🫧",
  "You're someone's reason to smile! 😁",
  "You're like a four-leaf clover: hard to find and lucky to have! 🍀",
  "You could survive a zombie apocalypse with your charm! 🧟",
  "If you were a vegetable, you'd be a cute-cumber! 🥒",
  "You're the human equivalent of a warm hug! 🤗",
  "Your kindness is a balm to all who encounter it! 💕",
  "You're more helpful than you realize! 🌟",
  "You light up every room you walk into! ✨",
  "You have the courage of a lion! 🦁",
  "You're proof that good things come in awesome packages! 🎁",
  "You make the world a better place just by being in it! 🌍"
]

const roasts = [
  "You're the reason God created the middle finger. 🖕",
  "If you were any slower, you'd be going backward. 🐌",
  "You bring everyone so much joy when you leave the room! 🚪",
  "Your secrets are always safe with me. I never even listen when you tell me them. 😴",
  "I'd agree with you, but then we'd both be wrong. 🤷",
  "You're like a cloud. When you disappear, it's a beautiful day! ☁️",
  "You're not stupid; you just have bad luck thinking. 🧠",
  "I'm not saying you're boring, but you could cure insomnia. 😴",
  "You're the human version of a participation award. 🏅",
  "If laughter is the best medicine, your face must be curing the world. 😂",
  "You're like a software update. Every time I see you, I think 'not now'. 💻",
  "Light travels faster than sound, which is why you seemed bright until you spoke. 💡",
  "You're proof that evolution can go in reverse. 🐒",
  "Your face makes onions cry. 🧅",
  "You're the reason we have instructions on shampoo bottles. 🧴"
]

let eagleplug = async (m, { conn, reply, command }) => {
  let target = m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : m.quoted ? m.quoted.sender : m.sender
  let targetName = target.split('@')[0]

  if (command === 'compliment') {
    let comp = compliments[Math.floor(Math.random() * compliments.length)]
    await conn.sendMessage(m.chat, {
      text: `💖 *Compliment for @${targetName}*\n\n${comp}`,
      mentions: [target]
    }, { quoted: m })
  } else {
    let roast = roasts[Math.floor(Math.random() * roasts.length)]
    await conn.sendMessage(m.chat, {
      text: `🔥 *Roast for @${targetName}*\n\n${roast}`,
      mentions: [target]
    }, { quoted: m })
  }
}

eagleplug.help = ['compliment']
eagleplug.tags = ['fun']
eagleplug.command = ['compliment']

module.exports = eagleplug
