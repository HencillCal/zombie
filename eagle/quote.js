const axios = require('axios')

const fallbackQuotes = [
  { content: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { content: "Innovation distinguishes between a leader and a follower.", author: "Steve Jobs" },
  { content: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
  { content: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { content: "It is during our darkest moments that we must focus to see the light.", author: "Aristotle" },
  { content: "The only impossible journey is the one you never begin.", author: "Tony Robbins" },
  { content: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { content: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { content: "Act as if what you do makes a difference. It does.", author: "William James" },
  { content: "What you get by achieving your goals is not as important as what you become by achieving your goals.", author: "Zig Ziglar" },
  { content: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" },
  { content: "Your limitation—it's only your imagination.", author: "Unknown" },
  { content: "Great things never come from comfort zones.", author: "Unknown" },
  { content: "Dream it. Wish it. Do it.", author: "Unknown" },
  { content: "Don't stop when you're tired. Stop when you're done.", author: "Unknown" }
]

let eagleplug = async (m, { reply }) => {
  try {
    let res = await axios.get('https://api.quotable.io/random', { timeout: 5000 })
    let q = res.data
    reply(`📜 *Quote of the Moment*\n\n"${q.content}"\n\n— *${q.author}*`)
  } catch {
    let q = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)]
    reply(`📜 *Quote of the Moment*\n\n"${q.content}"\n\n— *${q.author}*`)
  }
}

eagleplug.help = ['quote']
eagleplug.tags = ['fun']
eagleplug.command = ['quote', 'quotes']

module.exports = eagleplug
