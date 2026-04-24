const fetch = require('node-fetch');

let eagleplug = async (m, { reply, text, args }) => {
    if (!text) {
        return reply(
            `*Usage:*\n• .github <username> — View user profile\n• .github <username>/<repo> — View repository\n\n*Example:*\n.github torvalds\n.github microsoft/vscode`
        );
    }

    try {
        reply('⏳ Fetching GitHub data...');

        if (text.includes('/')) {
            const [owner, repo] = text.trim().split('/');
            const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
                headers: { 'User-Agent': 'ZynexMD' }
            });
            if (!res.ok) throw new Error('Repository not found.');
            const d = await res.json();

            reply(
                `📦 *GitHub Repository*\n\n` +
                `📋 *Name:* ${d.full_name}\n` +
                `📝 *Description:* ${d.description || 'N/A'}\n` +
                `🌐 *Language:* ${d.language || 'N/A'}\n` +
                `⭐ *Stars:* ${d.stargazers_count?.toLocaleString()}\n` +
                `🍴 *Forks:* ${d.forks_count?.toLocaleString()}\n` +
                `👁️ *Watchers:* ${d.watchers_count?.toLocaleString()}\n` +
                `🐛 *Open Issues:* ${d.open_issues_count?.toLocaleString()}\n` +
                `🔒 *Private:* ${d.private ? 'Yes' : 'No'}\n` +
                `📅 *Created:* ${new Date(d.created_at).toDateString()}\n` +
                `🔄 *Updated:* ${new Date(d.updated_at).toDateString()}\n` +
                `🔗 *URL:* ${d.html_url}`
            );
        } else {
            const res = await fetch(`https://api.github.com/users/${text.trim()}`, {
                headers: { 'User-Agent': 'ZynexMD' }
            });
            if (!res.ok) throw new Error('User not found.');
            const d = await res.json();

            await m.client.sendMessage(m.chat, {
                image: { url: d.avatar_url },
                caption:
                    `👤 *GitHub Profile*\n\n` +
                    `👤 *Name:* ${d.name || 'N/A'}\n` +
                    `🏷️ *Username:* @${d.login}\n` +
                    `📝 *Bio:* ${d.bio || 'N/A'}\n` +
                    `🏢 *Company:* ${d.company || 'N/A'}\n` +
                    `📍 *Location:* ${d.location || 'N/A'}\n` +
                    `👥 *Followers:* ${d.followers?.toLocaleString()}\n` +
                    `👣 *Following:* ${d.following?.toLocaleString()}\n` +
                    `📦 *Public Repos:* ${d.public_repos}\n` +
                    `📅 *Joined:* ${new Date(d.created_at).toDateString()}\n` +
                    `🔗 *Profile:* ${d.html_url}`,
            }, { quoted: m });
        }
    } catch (e) {
        reply(`❌ ${e.message}`);
    }
};

eagleplug.command = ['github', 'gh'];
eagleplug.tags = ['tool'];
eagleplug.help = ['github <username>', 'github <user>/<repo>'];

module.exports = eagleplug;
