const https = require('https');
const fs = require('fs');
const path = require('path');
const { execSync, spawn } = require('child_process');

const TOKEN = process.env.LOADER_BOT_TOKEN;
const FILE_ID = process.env.ZYNEX_FILE_ID;
const EXTRACT_DIR = path.join(__dirname, '.zynex_core');

function getFileUrl(token, fileId) {
    return new Promise((resolve, reject) => {
        https.get(`https://api.telegram.org/bot${token}/getFile?file_id=${fileId}`, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    if (json.ok) resolve(`https://api.telegram.org/file/bot${token}/${json.result.file_path}`);
                    else reject(new Error('Failed to get file path from Telegram'));
                } catch (e) { reject(e); }
            });
        }).on('error', reject);
    });
}

function downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        https.get(url, (res) => {
            res.pipe(file);
            file.on('finish', () => { file.close(); resolve(); });
        }).on('error', (err) => {
            fs.unlink(dest, () => {});
            reject(err);
        });
    });
}

function findRunDir(baseDir) {
    const entries = fs.readdirSync(baseDir);
    if (entries.length === 1) {
        const single = path.join(baseDir, entries[0]);
        if (fs.statSync(single).isDirectory()) return single;
    }
    return baseDir;
}

async function boot() {
    try {
        if (!TOKEN || !FILE_ID) {
            console.error('[ZYNEX] Missing LOADER_BOT_TOKEN or ZYNEX_FILE_ID environment variables.');
            process.exit(1);
        }

        console.log('[ZYNEX] Fetching core from Telegram...');

        if (fs.existsSync(EXTRACT_DIR)) {
            fs.rmSync(EXTRACT_DIR, { recursive: true, force: true });
        }
        fs.mkdirSync(EXTRACT_DIR, { recursive: true });

        const zipPath = path.join(__dirname, '.zynex_core.zip');
        const fileUrl = await getFileUrl(TOKEN, FILE_ID);
        await downloadFile(fileUrl, zipPath);

        console.log('[ZYNEX] Extracting...');
        execSync(`unzip -q -o "${zipPath}" -d "${EXTRACT_DIR}"`);
        fs.unlinkSync(zipPath);

        const runDir = findRunDir(EXTRACT_DIR);

        console.log('[ZYNEX] Installing dependencies...');
        execSync('npm install --legacy-peer-deps --silent', { cwd: runDir, stdio: 'inherit' });

        console.log('[ZYNEX] Launching bot...');
        const entry = fs.existsSync(path.join(runDir, 'server.js'))
            ? path.join(runDir, 'server.js')
            : path.join(runDir, 'index.js');

        const child = spawn(process.argv[0], [entry], {
            cwd: runDir,
            stdio: 'inherit',
            env: { ...process.env }
        });

        child.on('exit', (code) => {
            console.log(`[ZYNEX] Process exited (${code}). Restarting in 5s...`);
            setTimeout(boot, 5000);
        });

    } catch (err) {
        console.error('[ZYNEX] Loader error:', err.message);
        console.log('[ZYNEX] Retrying in 10s...');
        setTimeout(boot, 10000);
    }
}

boot();
