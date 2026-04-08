const axios = require('axios')

let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
  if (!text) return reply(`📦 Clone a GitHub repository as a zip file.\n\nUsage: ${prefix + command} https://github.com/user/repo`)
  if (!text.includes('github.com')) return reply(`❌ That doesn't look like a GitHub link.`)

  let regex1 = /(?:https|git)(?::\/\/|@)github\.com[\/:]([^\/:]+)\/(.+)/i
  let match = text.match(regex1)
  if (!match) return reply(`❌ Invalid GitHub link.`)

  let [, user, repo] = match
  repo = repo.replace(/\.git$/, '').replace(/\/$/, '')

  let apiUrl = `https://api.github.com/repos/${user}/${repo}`

  try {
    await reply('⏳ Fetching repository...')

    let repoInfo = await axios.get(apiUrl)
    let defaultBranch = repoInfo.data.default_branch || 'main'
    let repoName = repoInfo.data.name || repo

    let zipUrl = `https://github.com/${user}/${repo}/archive/refs/heads/${defaultBranch}.zip`
    let filename = `${repoName}-${defaultBranch}.zip`

    await conn.sendMessage(m.chat, {
      document: { url: zipUrl },
      fileName: filename,
      mimetype: 'application/zip',
      caption: `📦 *${user}/${repoName}*\n⭐ Stars: ${repoInfo.data.stargazers_count || 0}\n🍴 Forks: ${repoInfo.data.forks_count || 0}\n📝 ${repoInfo.data.description || 'No description'}`
    }, { quoted: m })
  } catch (err) {
    if (err.response && err.response.status === 404) {
      return reply(`❌ Repository not found. Make sure it exists and is public.`)
    }
    reply(`❌ Error: ${err.message}`)
  }
}

eagleplug.help = ['gitclone <url>']
eagleplug.tags = ['tools']
eagleplug.command = ['gitclone', 'git']

module.exports = eagleplug
