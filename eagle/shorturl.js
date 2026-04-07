const axios = require('axios');
const zlib = require('zlib');
const qs = require('querystring');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, sendBtn, text, prefix }) => {
    if (!text) return reply(S('🔗 Short URL', ['*Usage:* .shorturl <url>']));
    try {
        const res = await axios.post('https://kua.lat/shorten', qs.stringify({ url: text }), {
            responseType: 'arraybuffer',
            headers: {
                'Accept': 'application/json, text/javascript, */*; q=0.01',
                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                'Origin': 'https://kua.lat',
                'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36',
                'X-Requested-With': 'XMLHttpRequest',
            },
        });
        const enc = res.headers['content-encoding'];
        let decoded;
        if (enc === 'br') decoded = zlib.brotliDecompressSync(res.data);
        else if (enc === 'gzip') decoded = zlib.gunzipSync(res.data);
        else if (enc === 'deflate') decoded = zlib.inflateSync(res.data);
        else decoded = res.data;
        const result = JSON.parse(decoded.toString());
        if (!result?.data?.shorturl) return reply(S('⚠️ Short URL Error', ['*Reason:* Failed to shorten URL.']));
        const short = result.data.shorturl;
        const body = `╭══〘 *🔗 Short URL* 〙═⊷\n┃❍ *Original:* ${text.slice(0, 60)}${text.length > 60 ? '...' : ''}\n┃❍ *Short URL:* ${short}\n╰══════════════════⊷`;
        return sendBtn('🔗 Short URL', body, [
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '🔗 Open Short URL', url: short }) },
            { id: `${prefix}shorturl`, text: '🔄 Shorten Another' },
        ]);
    } catch (e) {
        return reply(S('⚠️ Short URL Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['shorturl'];
eagleplug.tags = ['tool'];
eagleplug.command = ['shorturl', 'short'];
module.exports = eagleplug;
