const axios = require('axios');
const cheerio = require('cheerio');
const { S } = require('../library/lib/style');

async function yt5sDownload(url) {
    const form = new URLSearchParams();
    form.append('q', url);
    form.append('vt', 'home');
    const { data } = await axios.post('https://yt5s.io/api/ajaxSearch', form, {
        headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    if (data.status !== 'ok') throw new Error('Provide a valid link.');
    const $ = cheerio.load(data.data);
    if (/facebook\.com|fb\.watch/i.test(url)) {
        const thumb = $('img').attr('src');
        const links = [];
        $('table tbody tr').each((_, el) => {
            const quality = $(el).find('.video-quality').text().trim();
            const link = $(el).find('a.download-link-fb').attr('href');
            if (quality && link) links.push({ quality, link });
        });
        if (links.length) return { platform: 'facebook', type: 'video', thumb, media: links[0].link };
        if (thumb) return { platform: 'facebook', type: 'image', media: thumb };
        throw new Error('No media found in that Facebook post.');
    } else if (/instagram\.com\/(p|reel)\//i.test(url)) {
        const video = $('a[title="Download Video"]').attr('href');
        const image = $('img').attr('src');
        if (video) return { platform: 'instagram', type: 'video', media: video };
        if (image) return { platform: 'instagram', type: 'image', media: image };
        throw new Error('No media found in that Instagram post.');
    }
    throw new Error('Provide a valid Facebook or Instagram link.');
}

let eagleplug = async (m, { conn, reply, sendBtn, args, prefix }) => {
    const url = args[0];
    if (!url) return reply(S('📥 FB/IG Download', [`*Usage:* .fbig <facebook or instagram link>`]));
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });
    try {
        const res = await yt5sDownload(url);
        if (res.type === 'video') {
            await conn.sendMessage(m.chat, {
                video: { url: res.media },
                caption: S('✅ Downloaded', [`*Platform:* ${res.platform}`, `*Type:* Video`]),
            }, { quoted: m });
        } else {
            await conn.sendMessage(m.chat, {
                image: { url: res.media },
                caption: S('✅ Downloaded', [`*Platform:* ${res.platform}`, `*Type:* Image`]),
            }, { quoted: m });
        }
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        return sendBtn('📥 FB/IG Download', '✅ Download complete!', [
            { id: `${prefix}fbig`, text: '🔄 Download Another' },
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Channel', url: 'https://t.me/Eagle1591' }) },
        ]);
    } catch (e) {
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        return reply(S('⚠️ Download Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['fbig'];
eagleplug.tags = ['downloader'];
eagleplug.command = ['fb', 'facebook', 'fbdl', 'ig', 'instagram', 'igdl', 'fbig'];
module.exports = eagleplug;
