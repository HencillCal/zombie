const axios = require('axios');

let eagleplug = async (m, { conn, reply, fkontak }) => {
  try {
    let me = m.sender;

    let stars = null;
    let forks = null;
    let watchers = null;
    let openIssues = null;
    let language = null;

    try {
      const { data } = await axios.get(
        'https://api.github.com/repos/lordeagle-tech/zynex',
        { timeout: 8000, headers: { 'User-Agent': 'ZYNEX-MD-Bot' } }
      );
      stars = data.stargazers_count;
      forks = data.forks_count;
      watchers = data.watchers_count;
      openIssues = data.open_issues_count;
      language = data.language;
    } catch (_) {}

    const statsLines = stars !== null
      ? `│ ⭐ *Stars:*    ${stars}\n│ 🍴 *Forks:*    ${forks}\n│ 👁️ *Watchers:* ${watchers}\n│ 🐛 *Issues:*   ${openIssues}\n│ 💻 *Language:* ${language || 'N/A'}\n│`
      : `│ _(Repo stats unavailable)_\n│`;

    const repos = `╭─ 𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 Repo Info
│
${statsLines}
│ 🔗 *GitHub:*
│ https://github.com/lordeagle-tech/zynex.git
│
│ ✈️ *Telegram:*
│ https://t.me/Eagle1591
│
│ 💬 *WhatsApp:*
│ https://wa.me/message/FIHWJ5LSARYCG1
│
│ 👑 *Owner:*
│ wa.me/254717459770
╰─────────────

@${me.split('@')[0]} ⭐ Star, fork and deploy!

> 𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 © 𝐋𝐎𝐑𝐃 𝐄𝐀𝐆𝐋𝐄`;

    conn.sendMessage(m.chat, {
      text: repos,
      contextInfo: {
        mentionedJid: [m.sender],
        forwardingScore: 99,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterJid: '120363402970332268@newsletter',
          serverMessageId: 20,
          newsletterName: '𝐙𝐘𝐍𝐄𝐗'
        },
        externalAdReply: {
          title: '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃',
          body: 'GitHub Repo',
          sourceUrl: 'https://github.com/lordeagle-tech/zynex.git',
          mediaType: 1
        }
      }
    }, { quoted: fkontak });

  } catch (error) {
    console.error(error);
    await reply('An error occurred!');
  }
};

eagleplug.help = ['repo'];
eagleplug.tags = ['script'];
eagleplug.command = ['repo', 'sc', 'script'];

module.exports = eagleplug;
