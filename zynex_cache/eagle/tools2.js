const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, q, args, prefix, quoted, mime, text, sender }) => {

    // ── qrcode ────────────────────────────────────────────────────────
    if (command === 'qrcode') {
        if (!q) return reply(S('📱 QR Code Generator', [`*Usage:* ${prefix}qrcode <text or url>`, `*Example:* ${prefix}qrcode https://example.com`]));
        await reply(S('⏳ Generating QR...', []));
        try {
            const url = `https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encodeURIComponent(q)}`;
            await conn.sendMessage(m.chat, { image: { url }, caption: S('📱 QR Code', [`*Content:* ${q.slice(0, 60)}`, `*Size:* 512x512`]) }, { quoted: m });
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── readqr / qr ───────────────────────────────────────────────────
    if (['readqr', 'qr'].includes(command)) {
        if (!quoted || !/image/.test(mime)) return reply(S('📱 Read QR Code', [`*Usage:* Reply to an image containing a QR code with ${prefix}${command}`]));
        try {
            await reply(S('⏳ Reading QR...', []));
            const media = await quoted.download();
            const base64 = media.toString('base64');
            const res = await axios.get(`https://api.qrserver.com/v1/read-qr-code/?fileurl=data:image/png;base64,${base64}`, { timeout: 30000 });
            const result = res.data?.[0]?.symbol?.[0]?.data;
            if (!result) throw new Error('Could not read QR code');
            return reply(S('📱 QR Code Result', [`*Content:* ${result}`]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── carbon ────────────────────────────────────────────────────────
    if (command === 'carbon') {
        if (!q) return reply(S('💻 Carbon Code Image', [`*Usage:* ${prefix}carbon <code>`, `*Example:* ${prefix}carbon console.log('hello')`]));
        await reply(S('⏳ Generating Code Image...', []));
        try {
            const res = await axios.get(`https://api.popcat.xyz/carbon?code=${encodeURIComponent(q)}`, { timeout: 30000, responseType: 'arraybuffer' });
            await conn.sendMessage(m.chat, { image: Buffer.from(res.data), caption: S('💻 Carbon', ['*Status:* Code image generated!']) }, { quoted: m });
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── countrycode / country ─────────────────────────────────────────
    if (['countrycode', 'country', 'callingcode', 'dialcode', 'countryinfo'].includes(command)) {
        if (!q) return reply(S('🌍 Country Info', [`*Usage:* ${prefix}${command} <country name or code>`, `*Example:* ${prefix}country Kenya`]));
        await reply(S('⏳ Fetching...', []));
        try {
            const res = await axios.get(`https://restcountries.com/v3.1/name/${encodeURIComponent(q)}?fullText=false`, { timeout: 15000 });
            const c = res.data[0];
            const callingCode = c.idd?.root ? `${c.idd.root}${(c.idd.suffixes || [''])[0]}` : 'N/A';
            return reply(S(`🌍 ${c.name.common}`, [
                `*Official Name:* ${c.name.official}`,
                `*Capital:* ${(c.capital || ['N/A'])[0]}`,
                `*Region:* ${c.region} / ${c.subregion}`,
                `*Population:* ${c.population?.toLocaleString()}`,
                `*Calling Code:* ${callingCode}`,
                `*Currency:* ${Object.values(c.currencies || {})[0]?.name || 'N/A'}`,
                `*Languages:* ${Object.values(c.languages || {}).join(', ')}`,
                `*Timezone:* ${(c.timezones || ['N/A'])[0]}`,
                `*Flag:* ${c.flag}`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Not Found', [`*Country:* ${q}`, `*Tip:* Try the full country name`]));
        }
    }

    // ── tourl / mediaurl / upload ─────────────────────────────────────
    if (['tourl', 'mediaurl', 'upload'].includes(command)) {
        if (!quoted) return reply(S('🔗 Upload to URL', [`*Usage:* Reply to any media with ${prefix}${command}`]));
        await reply(S('⏳ Uploading...', []));
        try {
            const media = await (quoted.msg || quoted).download?.() || await quoted.download();
            const mime2 = (quoted.msg || quoted).mimetype || 'application/octet-stream';
            const { TelegraPh } = require('../library/lib/function');
            const url = await TelegraPh(media, mime2).catch(() => null);
            if (!url) throw new Error('Upload failed');
            return reply(S('✅ Uploaded', [`*URL:* ${url}`, `*Mime:* ${mime2}`, `*Tip:* Link is temporary`]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── calc / calculate / math ───────────────────────────────────────
    if (['calc', 'calculate', 'math'].includes(command)) {
        if (!q) return reply(S('🧮 Calculator', [`*Usage:* ${prefix}${command} <expression>`, `*Example:* ${prefix}calc 25 * 4 + 10 / 2`]));
        try {
            const safeQ = q.replace(/[^0-9+\-*/().\s%^]/g, '');
            if (!safeQ) throw new Error('Invalid expression');
            const result = Function(`"use strict"; return (${safeQ})`)();
            return reply(S('🧮 Calculator', [`*Expression:* ${q}`, `*Result:* ${result}`]));
        } catch (e) {
            return reply(S('⚠️ Math Error', [`*Expression:* ${q}`, `*Reason:* ${e.message}`]));
        }
    }
};

eagleplug.help = ['tools2'];
eagleplug.tags = ['tool'];
eagleplug.command = ['qrcode', 'readqr', 'qr', 'carbon', 'countrycode', 'country', 'callingcode', 'dialcode', 'countryinfo', 'tourl', 'mediaurl', 'upload', 'calc', 'calculate', 'math'];
module.exports = eagleplug;
