const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, text }) => {
    if (!text) return reply(S('📦 Git Clone', ['*Usage:* .gitclone <github repo url>']));
    if (!text.includes('github.com')) return reply(S('⚠️ Invalid URL', ['*Reason:* That is not a GitHub repo link.']));
    try {
        const regex = /(?:https|git)(?::\/\/|@)github\.com[\/:]([^\/:]+)\/(.+)/i;
        const [, user, repo] = text.match(regex) || [];
        if (!user || !repo) return reply(S('⚠️ Invalid URL', ['*Reason:* Could not parse GitHub URL.']));
        const cleanRepo = repo.replace(/.git$/, '');
        const url = `https://api.github.com/repos/${user}/${cleanRepo}/zipball`;
        const headRes = await fetch(url, { method: 'HEAD' });
        const disposition = headRes.headers.get('content-disposition') || '';
        const filename = (disposition.match(/attachment; filename=(.*)/) || [])[1] || `${cleanRepo}.zip`;
        await conn.sendMessage(m.chat, {
            document: { url },
            fileName: filename,
            mimetype: 'application/zip',
            caption: S('✅ Git Clone', [`*Repo:* ${user}/${cleanRepo}`, `*File:* ${filename}`]),
        }, { quoted: m });
    } catch (e) {
        return reply(S('⚠️ Clone Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['gitclone'];
eagleplug.tags = ['tool'];
eagleplug.command = ['gitclone'];
module.exports = eagleplug;
