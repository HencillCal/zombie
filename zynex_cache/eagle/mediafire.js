const axios = require('axios');

const MF_PATTERNS = [
    /id="downloadButton"[^>]+href="([^"]+)"/,
    /aria-label="Download file"[^>]+href="([^"]+)"/,
    /href="(https:\/\/download\d*\.mediafire\.com[^"]+)"/,
    /"direct_download_url"\s*:\s*"([^"]+)"/,
    /window\.location\.href\s*=\s*["']([^"']+)["']/,
    /dl_url\s*[:=]\s*["']([^"']+)["']/,
];

const NAME_PATTERN  = /<div class="filename"[^>]*>([^<]+)<\/div>/;
const SIZE_PATTERNS = [
    /class="file-size"[^>]*>([^<]+)</,
    /"fileSize"\s*:\s*"([^"]+)"/,
    /\bfileSize\b[^"]*"([^"]+)"/,
];

const extractLink = (html) => {
    for (const p of MF_PATTERNS) {
        const m = html.match(p);
        if (m?.[1] && m[1].startsWith('http')) return m[1];
    }
    return null;
};

const extractMeta = (html) => {
    const name = html.match(NAME_PATTERN)?.[1]?.trim() ||
                 html.match(/<title>([^<|]+)/)?.[1]?.trim() ||
                 'Unknown file';
    let size = 'Unknown';
    for (const p of SIZE_PATTERNS) {
        const m = html.match(p);
        if (m?.[1]) { size = m[1].trim(); break; }
    }
    return { name, size };
};

let eagleplug = async (m, { reply, conn, text, prefix, command }) => {
    if (!text) return reply(
        `📥 *MediaFire Downloader*\n\n` +
        `Usage: *${prefix}${command} <mediafire link>*\n\n` +
        `Example:\n*${prefix}${command} https://www.mediafire.com/file/abc123/file.zip/file*`
    );

    if (!text.match(/mediafire\.com\//i))
        return reply('❌ Invalid link. Please send a valid MediaFire URL.');

    // Normalise — ensure it ends with /file if missing
    let url = text.trim();
    if (!url.startsWith('http')) url = 'https://' + url;

    reply('⏳ Fetching download link...');

    let html;
    try {
        const res = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml',
                'Accept-Language': 'en-US,en;q=0.9',
            },
            timeout: 20000,
        });
        html = res.data;
    } catch (e) {
        return reply(`❌ Could not fetch the MediaFire page.\n\n_${e.message}_`);
    }

    const dlLink = extractLink(html);
    if (!dlLink) {
        return reply(
            `❌ Could not extract download link.\n\n` +
            `This may happen if:\n` +
            `• The file has been deleted or made private\n` +
            `• MediaFire requires CAPTCHA verification\n` +
            `• The link format is unsupported\n\n` +
            `Please verify the link is public and accessible.`
        );
    }

    const { name, size } = extractMeta(html);

    const ext = name.split('.').pop()?.toLowerCase() || '';
    const isMedia = ['mp4', 'mp3', 'jpg', 'jpeg', 'png', 'gif', 'webp', 'ogg', 'opus', 'wav', 'm4a'].includes(ext);
    const isDoc   = ['pdf', 'zip', 'rar', 'apk', 'docx', 'xlsx', 'pptx', 'txt', 'csv', 'tar', 'gz', '7z'].includes(ext);

    const caption =
        `📥 *MediaFire Download*\n\n` +
        `📄 *File:* ${name}\n` +
        `📦 *Size:* ${size}\n\n` +
        `> 🤖 ZYNEX-MD`;

    try {
        if (isMedia && ['mp4'].includes(ext)) {
            await conn.sendMessage(m.chat, {
                video: { url: dlLink }, caption, mimetype: 'video/mp4'
            }, { quoted: m });

        } else if (['mp3', 'ogg', 'opus', 'wav', 'm4a'].includes(ext)) {
            await conn.sendMessage(m.chat, {
                audio: { url: dlLink }, mimetype: 'audio/mpeg', ptt: false
            }, { quoted: m });

        } else if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
            await conn.sendMessage(m.chat, {
                image: { url: dlLink }, caption
            }, { quoted: m });

        } else if (isDoc) {
            await conn.sendMessage(m.chat, {
                document: { url: dlLink },
                fileName: name,
                mimetype: 'application/octet-stream',
                caption
            }, { quoted: m });

        } else {
            // Unknown type — just send the link
            await conn.sendMessage(m.chat, {
                text: `${caption}\n\n🔗 *Download Link:*\n${dlLink}`
            }, { quoted: m });
        }
    } catch (sendErr) {
        // File likely too large to relay — send the direct link instead
        await conn.sendMessage(m.chat, {
            text:
                `${caption}\n\n` +
                `⚠️ _File too large to send directly_\n\n` +
                `🔗 *Direct Download Link:*\n${dlLink}`
        }, { quoted: m });
    }
};

eagleplug.command     = ['mediafire', 'mfdl', 'mf'];
eagleplug.tags        = ['downloader'];
eagleplug.help        = ['mediafire <link> — download file from MediaFire'];
eagleplug.description = 'Download files from MediaFire';
eagleplug.emoji       = '📥';

module.exports = eagleplug;
