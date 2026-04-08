const axios = require('axios');
const fs    = require('fs');
const path  = require('path');
const crypto = require('crypto');

const REPO   = 'lordeagle-tech/zynex';
const BRANCH = 'main';
const API    = 'https://api.github.com';
// File to persist the last pulled commit SHA (independent of Replit's git)
const LAST_SHA_FILE = '.last_github_sha';

const ghHeaders = () => {
    const token = process.env.GITHUB_TOKEN;
    if (!token) throw new Error('GITHUB_TOKEN not configured');
    return {
        Authorization: `token ${token}`,
        'User-Agent':  'zynex-bot',
        Accept:        'application/vnd.github.v3+json',
    };
};

// Get latest commit + tree from GitHub
const getRemoteTree = async () => {
    const H = ghHeaders();
    const { data: br } = await axios.get(`${API}/repos/${REPO}/branches/${BRANCH}`, { headers: H, timeout: 15000 });
    const commitSha = br.commit.sha;
    const treeSha   = br.commit.commit.tree.sha;
    const { data: tree } = await axios.get(`${API}/repos/${REPO}/git/trees/${treeSha}?recursive=1`, { headers: H, timeout: 25000 });
    return { commitSha, files: tree.tree || [] };
};

// Git blob SHA = sha1("blob <size>\0<content>")
const gitBlobSha = (content) => {
    const buf = Buffer.isBuffer(content) ? content : Buffer.from(content);
    return crypto.createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');
};

// Download a file from GitHub and write to disk
const downloadFile = async (filePath) => {
    const H = ghHeaders();
    const { data } = await axios.get(`${API}/repos/${REPO}/contents/${encodeURIComponent(filePath)}?ref=${BRANCH}`, { headers: H, timeout: 20000 });
    const content = Buffer.from(data.content, 'base64');
    const dir = path.dirname(filePath);
    if (dir && dir !== '.') fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, content);
    return content;
};

const readLastSha = () => { try { return fs.readFileSync(LAST_SHA_FILE, 'utf8').trim(); } catch { return null; } };
const saveLastSha = (sha) => { try { fs.writeFileSync(LAST_SHA_FILE, sha + '\n', 'utf8'); } catch {} };

// Dirs we never overwrite from GitHub
const SKIP = ['node_modules', 'sessions', '.git', '.local', 'auth_info_baileys'];
const shouldSkip = (f) => SKIP.some(d => f === d || f.startsWith(d + '/') || f.startsWith(d + '\\'));

let eagleplug = async (m, { conn, reply, prefix, command, isPrimaryOwner }) => {
    if (!isPrimaryOwner) return reply(global.mess?.owner || '❌ Primary owner only.');

    // ── gitinfo / gitcheck ────────────────────────────────────────────────────
    if (command === 'gitinfo' || command === 'gitcheck') {
        await reply('⏳ Checking GitHub...');
        try {
            const { commitSha } = await getRemoteTree();
            const lastSha = readLastSha();
            const upToDate = lastSha && lastSha === commitSha;
            return reply(
                `╭══〘 *📦 GIT STATUS* 〙═⊷\n` +
                `┃🌐 *Remote:* \`${commitSha.slice(0, 10)}\`\n` +
                `┃💾 *Last pull:* \`${(lastSha || 'never').slice(0, 10)}\`\n` +
                `┃📊 *Status:* ${upToDate ? '✅ Up to date' : '⚠️ Updates available'}\n` +
                `┃🏠 *Repo:* ${REPO}\n` +
                `┃🌿 *Branch:* ${BRANCH}\n` +
                `╰══════════════════⊷\n\n` +
                (upToDate ? '' : `Use *${prefix}update* to pull latest changes.`)
            );
        } catch (e) {
            return reply('❌ Git check failed: ' + e.message);
        }
    }

    // ── gitpull / update ──────────────────────────────────────────────────────
    await conn.sendMessage(m.chat, { react: { text: '🔄', key: m.key } }).catch(() => {});
    await reply('⏳ Fetching file list from GitHub...');

    try {
        const { commitSha, files } = await getRemoteTree();
        const lastSha = readLastSha();

        if (lastSha && lastSha === commitSha) {
            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
            return reply(`✅ *Already up to date!*\nCommit: \`${commitSha.slice(0, 10)}\``);
        }

        // Find files that differ by comparing local blob SHA vs remote
        const blobs = files.filter(f => f.type === 'blob' && !shouldSkip(f.path));
        const toUpdate = [];

        for (const f of blobs) {
            try {
                const local = fs.readFileSync(f.path);
                const localSha = gitBlobSha(local);
                if (localSha !== f.sha) toUpdate.push({ path: f.path, status: 'modified' });
            } catch {
                // File doesn't exist locally — it's new
                toUpdate.push({ path: f.path, status: 'added' });
            }
        }

        if (!toUpdate.length) {
            saveLastSha(commitSha);
            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
            return reply(`✅ *Already up to date!*\nNo local files differ from GitHub.`);
        }

        await reply(`📦 *Found ${toUpdate.length} file(s) to update...*`);

        let updated = 0, errors = [];
        for (const f of toUpdate) {
            try {
                await downloadFile(f.path);
                updated++;
            } catch (e) {
                errors.push(`${f.path}: ${e.message}`);
            }
        }

        saveLastSha(commitSha);

        const fileList = toUpdate.slice(0, 12).map(f => `${f.status === 'added' ? '➕' : '📝'} ${f.path}`);

        const msg =
            `╭══〘 *✅ BOT UPDATED* 〙═⊷\n` +
            `┃🆕 *Commit:* \`${commitSha.slice(0, 10)}\`\n` +
            `┃📦 *Updated:* ${updated} file(s)\n` +
            `┃❌ *Errors:* ${errors.length}\n` +
            `╰══════════════════⊷\n\n` +
            `*Files updated:*\n${fileList.join('\n')}` +
            (toUpdate.length > 12 ? `\n_...and ${toUpdate.length - 12} more_` : '') +
            (errors.length ? `\n\n⚠️ *Errors:*\n${errors.slice(0, 3).join('\n')}` : '') +
            `\n\n> ♻️ *Restarting automatically to apply changes...*`;

        await conn.sendMessage(m.chat, { text: msg }, { quoted: m });
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});

        // Auto-restart so new files take effect immediately
        // Pterodactyl / pm2 / nodemon will bring the process back up
        setTimeout(() => process.exit(0), 3000);

    } catch (err) {
        console.error('[GITPULL]', err?.message || err);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        reply('❌ Update failed: ' + (err?.message || 'Unknown error'));
    }
};

eagleplug.command = ['update', 'botupdate', 'gitcheck'];
eagleplug.tags    = ['owner'];
eagleplug.help    = ['update — pull latest from GitHub (primary owner only)', 'gitinfo — check update status'];

module.exports = eagleplug;
