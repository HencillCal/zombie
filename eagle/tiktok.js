const axios = require('axios');

let eagleplug = async (m, { text, reply, conn, prefix, command }) => {
    if (!text) return reply(`Example: ${prefix}${command} <tiktok link>`);
    if (!text.match(/tiktok\.com|vm\.tiktok|vt\.tiktok/i)) return reply('❌ Invalid TikTok link. Please send a valid TikTok URL.');

    reply(global.mess.wait);

    let data;
    try {
        const res = await axios.post('https://tikwm.com/api/', new URLSearchParams({ url: text, hd: '1' }), {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            timeout: 20000
        });
        if (res.data.code !== 0) throw new Error(res.data.msg || 'API returned error');
        data = res.data.data;
    } catch (err) {
        return reply(`❌ Failed to fetch TikTok info.\n\n_${err.message}_`);
    }

    const videoUrl = data.hdplay || data.play;
    const audioUrl = data.music;
    const title = (data.title || 'TikTok Video').slice(0, 200);
    const caption = `🎵 *${title}*\n\n*Downloaded by ${global.botname}*\n> ${prefix}${command}`;

    try {
        await conn.sendMessage(m.chat, {
            video: { url: videoUrl },
            caption,
            mimetype: 'video/mp4'
        }, { quoted: m });

        await conn.sendMessage(m.chat, {
            audio: { url: audioUrl },
            mimetype: 'audio/mpeg',
            ptt: false
        }, { quoted: m });

    } catch (sendErr) {
        reply(`❌ Failed to send: ${sendErr.message}`);
    }
};

eagleplug.help = ['tt <link>', 'tiktok <link>'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['tt', 'tiktok'];
eagleplug.description = 'Download TikTok video + audio (no watermark)';
eagleplug.emoji = '🎵';
eagleplug.category = 'downloader';

module.exports = eagleplug;
