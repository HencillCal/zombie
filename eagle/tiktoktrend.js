const axios = require('axios');

const API = 'https://api.brokenvzn.de5.net/api/tiktok/trending';

// Default region — Kenya; user can override with e.g. ptttrend us
const DEFAULT_REGION = 'ke';

const fmt = (n) => {
    if (!n) return '0';
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
    if (n >= 1_000)     return (n / 1_000).toFixed(1) + 'K';
    return String(n);
};

let eagleplug = async (m, { conn, reply, text, prefix, command }) => {
    const region = (text || DEFAULT_REGION).trim().toLowerCase().slice(0, 2);

    reply(`⏳ Fetching TikTok trends for *${region.toUpperCase()}*...`);

    let results;
    try {
        const { data } = await axios.get(`${API}?region=${region}`, { timeout: 20000 });
        if (!data?.status || !Array.isArray(data.result) || data.result.length === 0) {
            return reply(`❌ No trending videos found for region *${region.toUpperCase()}*.\n\nTry: *${prefix}${command} us* or *${prefix}${command} ke*`);
        }
        results = data.result.slice(0, 5);
    } catch (e) {
        return reply(`❌ Failed to fetch trends: ${e.message}`);
    }

    for (let i = 0; i < results.length; i++) {
        const v = results[i];
        const s = v.stats || {};
        const author = v.author?.nickname || v.author?.username || 'Unknown';
        const videoUrl = v.media?.noWatermark;

        const caption =
            `🔥 *TikTok Trending #${i + 1} — ${region.toUpperCase()}*\n\n` +
            `📝 ${(v.title || 'No title').slice(0, 180)}\n` +
            `👤 *@${v.author?.username || 'unknown'}* (${author})\n` +
            `⏱️ ${v.duration}s\n\n` +
            `👀 *Views:* ${fmt(s.views)}   ❤️ *Likes:* ${fmt(s.likes)}\n` +
            `💬 *Comments:* ${fmt(s.comments)}   🔗 *Shares:* ${fmt(s.shares)}\n\n` +
            `> 🤖 ZYNEX-MD | ${prefix}${command} [country]`;

        try {
            if (videoUrl) {
                await conn.sendMessage(m.chat, {
                    video: { url: videoUrl },
                    caption,
                    mimetype: 'video/mp4'
                }, { quoted: m });
            } else if (v.cover) {
                // fallback: send cover image if no video URL
                await conn.sendMessage(m.chat, {
                    image: { url: v.cover },
                    caption,
                }, { quoted: m });
            } else {
                await conn.sendMessage(m.chat, { text: caption }, { quoted: m });
            }
        } catch (e) {
            reply(`⚠️ Could not send video #${i + 1}: ${e.message}`);
        }

        // small delay between videos to avoid flooding
        if (i < results.length - 1) await new Promise(r => setTimeout(r, 1500));
    }
};

eagleplug.command     = ['tiktoktrend', 'tiktoktrending', 'tttrend', 'ttrend'];
eagleplug.tags        = ['downloader'];
eagleplug.help        = ['tiktoktrend [country] — show top 5 trending TikToks (default: KE)'];
eagleplug.description = 'TikTok trending videos by country';
eagleplug.emoji       = '🔥';

module.exports = eagleplug;
