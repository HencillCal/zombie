const axios = require('axios')

function decodeHtml(html) {
  return html.replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&eacute;/g, 'é')
    .replace(/&rsquo;/g, "'")
    .replace(/&lsquo;/g, "'")
    .replace(/&rdquo;/g, '"')
    .replace(/&ldquo;/g, '"')
    .replace(/&hellip;/g, '...')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
}

let eagleplug = async (m, { conn, reply }) => {
  try {
    let res = await axios.get('https://opentdb.com/api.php?amount=1&type=multiple', { timeout: 10000 })
    let data = res.data.results[0]

    let question = decodeHtml(data.question)
    let correct = decodeHtml(data.correct_answer)
    let options = [...data.incorrect_answers.map(a => decodeHtml(a)), correct]
    options.sort(() => Math.random() - 0.5)

    let correctIndex = options.indexOf(correct)
    let labels = ['A', 'B', 'C', 'D']

    let text = `🧠 *TRIVIA TIME!*\n\n`
    text += `📂 Category: *${decodeHtml(data.category)}*\n`
    text += `⚡ Difficulty: *${data.difficulty.toUpperCase()}*\n\n`
    text += `❓ ${question}\n\n`
    options.forEach((opt, i) => {
      text += `${labels[i]}. ${opt}\n`
    })
    text += `\n_Reply with A, B, C, or D_\n`
    text += `\n||Answer: ${labels[correctIndex]}. ${correct}||`

    reply(text)
  } catch {
    reply('❌ Failed to fetch trivia question. Try again later.')
  }
}

eagleplug.help = ['trivia']
eagleplug.tags = ['fun']
eagleplug.command = ['trivia', 'quiz']

module.exports = eagleplug
