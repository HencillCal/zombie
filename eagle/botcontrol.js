const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const https = require('https');

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  GitHub repo info for this bot
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const GITHUB_USER = 'lordeagle-tech';
const GITHUB_REPO = 'zynex';
const GITHUB_BRANCH = 'main';
const GITHUB_REPO_URL = `https://github.com/${GITHUB_USER}/${GITHUB_REPO}`;
const GITHUB_API = `https://api.github.com/repos/${GITHUB_USER}/${GITHUB_REPO}`;
const GITHUB_ZIP = `${GITHUB_REPO_URL}/archive/refs/heads/${GITHUB_BRANCH}.zip`;
const BOT_DIR = path.join(__dirname, '..');

// Helper: run shell command and return stdout
function runShell(cmd, cwd = BOT_DIR) {
    return new Promise((resolve, reject) => {
        exec(cmd, { cwd, timeout: 60000, maxBuffer: 1024 * 1024 * 10 }, (err, stdout, stderr) => {
            if (err) return reject(new Error(stderr || err.message));
            resolve(stdout.trim());
        });
    });
}

// Helper: get GitHub auth headers (uses GITHUB_TOKEN if available)
function githubHeaders() {
    const headers = { 'User-Agent': 'ZYNEX-Bot' };
    if (process.env.GITHUB_TOKEN) headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
    return headers;
}

// Helper: download file from URL to disk
function downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        https.get(url, { headers: githubHeaders() }, res => {
            // Follow redirects (GitHub zip returns 302)
            if (res.statusCode === 301 || res.statusCode === 302) {
                file.close();
                fs.unlinkSync(dest);
                return downloadFile(res.headers.location, dest).then(resolve).catch(reject);
            }
            if (res.statusCode !== 200) {
                file.close();
                return reject(new Error(`HTTP ${res.statusCode}`));
            }
            res.pipe(file);
            file.on('finish', () => file.close(resolve));
        }).on('error', err => {
            file.close();
            try { fs.unlinkSync(dest); } catch (_) {}
            reject(err);
        });
    });
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  MAIN PLUGIN HANDLER
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
let eagleplug = async (m, { conn, command, text, reply, isOwner, isPrimaryOwner, prefix }) => {
    if (!isPrimaryOwner) return reply(`❌ This command is restricted to the main bot owner only.`);

    // ─────────────────────────────────────────────
    // .restart — gracefully restart the bot process
    // ─────────────────────────────────────────────
    if (command === 'restart') {
        await reply('🔄 *Restarting bot...*\n\n_Please wait a moment, the bot will be back online shortly._');
        setTimeout(() => {
            process.exit(0); // pm2 / forever / nodemon will auto-restart
        }, 2000);
        return;
    }

    // ─────────────────────────────────────────────
    // .shutdown — stop the bot process
    // ─────────────────────────────────────────────
    if (command === 'shutdown') {
        await reply('🛑 *Shutting down bot...*\n\n_Run `npm start` on the server to bring it back online._');
        setTimeout(() => {
            process.exit(1);
        }, 2000);
        return;
    }

    // ─────────────────────────────────────────────
    // .update — pull latest changes from GitHub
    // ─────────────────────────────────────────────
    if (command === 'update') {
        await reply('🔄 *Checking for updates from GitHub...*');
        try {
            // 1. Fetch latest commit info from API
            const { data: latestCommit } = await axios.get(`${GITHUB_API}/commits/${GITHUB_BRANCH}`, {
                headers: githubHeaders()
            });
            const latestSha = latestCommit.sha.slice(0, 7);
            const commitMsg = latestCommit.commit.message;
            const commitDate = new Date(latestCommit.commit.author.date).toLocaleString();

            // 2. Get local commit hash
            const localSha = await runShell('git rev-parse --short HEAD').catch(() => 'unknown');

            if (localSha === latestSha) {
                return reply(
                    `✅ *Bot is already up to date!*\n\n` +
                    `📌 Current: \`${localSha}\`\n` +
                    `📝 Latest: \`${latestSha}\`\n` +
                    `🕐 Date: ${commitDate}`
                );
            }

            await reply(
                `⬆️ *New update found!*\n\n` +
                `📌 Current: \`${localSha}\`\n` +
                `📌 Latest: \`${latestSha}\`\n` +
                `📝 Commit: _${commitMsg}_\n` +
                `🕐 Date: ${commitDate}\n\n` +
                `⏳ Pulling updates...`
            );

            // 3. Run git pull
            const pullOutput = await runShell('git pull origin ' + GITHUB_BRANCH);

            await reply(
                `✅ *Update successful!*\n\n` +
                `\`\`\`${pullOutput}\`\`\`\n\n` +
                `🔄 Restarting bot to apply changes...`
            );

            setTimeout(() => process.exit(0), 3000);

        } catch (err) {
            console.error('[UPDATE]', err);
            await reply(`❌ *Update failed:*\n\n\`\`\`${err.message}\`\`\`\n\n_Try .gitpull for a forced update._`);
        }
        return;
    }

    // ─────────────────────────────────────────────
    // .gitpull — force git pull (discards local changes)
    // ─────────────────────────────────────────────
    if (command === 'gitpull') {
        await reply('⚡ *Force pulling from GitHub...*\n\n⚠️ _Local changes will be overwritten!_');
        try {
            await runShell('git fetch --all');
            const out = await runShell(`git reset --hard origin/${GITHUB_BRANCH}`);
            await reply(
                `✅ *Force pull done!*\n\n\`\`\`${out}\`\`\`\n\n` +
                `🔄 Restarting bot...`
            );
            setTimeout(() => process.exit(0), 3000);
        } catch (err) {
            console.error('[GITPULL]', err);
            await reply(`❌ *Force pull failed:*\n\n\`\`\`${err.message}\`\`\``);
        }
        return;
    }

    // ─────────────────────────────────────────────
    // .gitzip — download the full repo as a zip
    // ─────────────────────────────────────────────
    if (command === 'gitzip') {
        await reply(`📦 *Downloading repo zip from GitHub...*\n\n🔗 ${GITHUB_ZIP}`);
        const zipPath = path.join(BOT_DIR, `${GITHUB_REPO}-${GITHUB_BRANCH}.zip`);
        try {
            await downloadFile(GITHUB_ZIP, zipPath);
            const stat = fs.statSync(zipPath);
            const sizeMB = (stat.size / 1024 / 1024).toFixed(2);

            await conn.sendMessage(m.chat, {
                document: fs.readFileSync(zipPath),
                mimetype: 'application/zip',
                fileName: `${GITHUB_REPO}-${GITHUB_BRANCH}.zip`,
                caption:
                    `✅ *Repo ZIP downloaded!*\n\n` +
                    `📁 File: \`${GITHUB_REPO}-${GITHUB_BRANCH}.zip\`\n` +
                    `📏 Size: ${sizeMB} MB\n` +
                    `🔗 Source: ${GITHUB_REPO_URL}`
            }, { quoted: m });

            // Clean up zip file after sending
            fs.unlinkSync(zipPath);
        } catch (err) {
            console.error('[GITZIP]', err);
            // Clean up on failure
            try { fs.unlinkSync(zipPath); } catch (_) {}
            await reply(`❌ *Zip download failed:*\n\n\`\`\`${err.message}\`\`\``);
        }
        return;
    }

    // ─────────────────────────────────────────────
    // .gitinfo — show GitHub repo stats
    // ─────────────────────────────────────────────
    if (command === 'gitinfo') {
        try {
            const { data } = await axios.get(GITHUB_API, {
                headers: githubHeaders()
            });
            const { data: commit } = await axios.get(`${GITHUB_API}/commits/${GITHUB_BRANCH}`, {
                headers: githubHeaders()
            });
            const localSha = await runShell('git rev-parse --short HEAD').catch(() => 'unknown');

            const info =
                `🔗 *GitHub Repo Info*\n` +
                `━━━━━━━━━━━━━━━━━━━━\n` +
                `📁 Repo: \`${data.full_name}\`\n` +
                `🌿 Branch: \`${GITHUB_BRANCH}\`\n` +
                `⭐ Stars: ${data.stargazers_count}\n` +
                `🍴 Forks: ${data.forks_count}\n` +
                `👁️ Watchers: ${data.watchers_count}\n` +
                `━━━━━━━━━━━━━━━━━━━━\n` +
                `📌 Local SHA: \`${localSha}\`\n` +
                `📌 Remote SHA: \`${commit.sha.slice(0, 7)}\`\n` +
                `📝 Latest commit: _${commit.commit.message}_\n` +
                `🕐 Pushed: ${new Date(commit.commit.author.date).toLocaleString()}\n` +
                `━━━━━━━━━━━━━━━━━━━━\n` +
                `🔗 ${GITHUB_REPO_URL}`;

            await reply(info);
        } catch (err) {
            await reply(`❌ *Failed to fetch repo info:*\n\n\`\`\`${err.message}\`\`\``);
        }
        return;
    }

    // ─────────────────────────────────────────────
    // .fileupdate — upload a file from WhatsApp to the server
    // Send a file with caption: .fileupdate path/to/save.js
    // Or reply to a file with: .fileupdate path/to/save.js
    // ─────────────────────────────────────────────
    if (command === 'fileupdate' || command === 'wupdate') {
        // Get the message that has the file (direct or quoted)
        const fileMsg = m.quoted || m;
        const fileMsgType = fileMsg?.mtype || '';
        const isFile = ['documentMessage', 'imageMessage', 'videoMessage', 'audioMessage'].includes(fileMsgType);

        if (!isFile) {
            return reply(
                `📁 *File Update — Upload a file to the server*\n\n` +
                `*How to use:*\n` +
                `1. Send the file with caption:\n` +
                `   \`${prefix}fileupdate eagleplugs/myplugin.js\`\n\n` +
                `2. Or reply to an existing file:\n` +
                `   \`${prefix}fileupdate eagleplugs/myplugin.js\`\n\n` +
                `*Examples:*\n` +
                `• \`${prefix}fileupdate eagleplugs/menu.js\`\n` +
                `• \`${prefix}fileupdate config.json\`\n` +
                `• \`${prefix}fileupdate library/lib/function.js\`\n\n` +
                `⚠️ _Path is relative to the bot root folder._`
            );
        }

        // Determine save path
        const fileName = fileMsg?.message?.[fileMsgType]?.fileName || `file_${Date.now()}`;
        const savePath = text ? text.trim() : fileName;

        // Block dangerous paths
        const resolved = path.resolve(BOT_DIR, savePath);
        if (!resolved.startsWith(BOT_DIR)) {
            return reply(`❌ *Invalid path.* Cannot write outside the bot folder.`);
        }

        await reply(`⏳ *Downloading file...*\n📁 Target: \`${savePath}\``);

        try {
            // Download the file buffer from WhatsApp
            const buffer = await conn.downloadMediaMessage(fileMsg);
            if (!buffer || buffer.length === 0) throw new Error('Downloaded file is empty.');

            // Create directories if needed
            const dir = path.dirname(resolved);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

            // Backup existing file before overwriting
            if (fs.existsSync(resolved)) {
                const backupPath = resolved + '.bak';
                fs.copyFileSync(resolved, backupPath);
            }

            // Write the file
            fs.writeFileSync(resolved, buffer);
            const sizekB = (buffer.length / 1024).toFixed(2);

            await reply(
                `✅ *File saved successfully!*\n\n` +
                `📁 Path: \`${savePath}\`\n` +
                `📏 Size: ${sizekB} KB\n\n` +
                `_Use ${prefix}restart to apply changes if you updated a plugin._`
            );
        } catch (err) {
            console.error('[FILEUPDATE]', err);
            await reply(`❌ *File save failed:*\n\n\`\`\`${err.message}\`\`\``);
        }
        return;
    }

    // ─────────────────────────────────────────────
    // Default: show help menu
    // ─────────────────────────────────────────────
    const menu =
        `🤖 *Bot Control Commands*\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `⚙️ *Bot Management:*\n` +
        `• *${prefix}restart* — Restart the bot\n` +
        `• *${prefix}shutdown* — Stop the bot\n\n` +
        `🔄 *GitHub Updates:*\n` +
        `• *${prefix}gitpull* — Force pull (overwrites local changes)\n` +
        `• *${prefix}gitzip* — Download full repo as a .zip file\n` +
        `• *${prefix}gitinfo* — Show repo info & commit status\n\n` +
        `📁 *File Management:*\n` +
        `• *${prefix}fileupdate <path>* — Upload a file from WhatsApp to server\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━\n` +
        `🔗 Repo: ${GITHUB_REPO_URL}`;

    await reply(menu);
};

eagleplug.command = [
    'restart', 'shutdown',
    'gitpull', 'gitzip', 'gitinfo',
    'fileupdate', 'wupdate',
    'botcontrol'
];
eagleplug.tags = ['owner'];
eagleplug.help = [
    'restart', 'shutdown',
    'gitpull', 'gitzip', 'gitinfo'
];

module.exports = eagleplug;
