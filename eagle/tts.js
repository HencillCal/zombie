const axios = require('axios');
const { S } = require('../library/lib/style');

const LANG_MAP = { 'sw': 'sw', 'en': 'en', 'fr': 'fr', 'es': 'es', 'de': 'de', 'ar': 'ar', 'hi': 'hi', 'zh': 'zh' };

let eagleplug = async (m, { conn, reply, command, args, q, prefix, text }) => {
    const input = q || text;
    if (!input) return reply(S('🔊 Text to Speech', [
        `*Usage:* ${prefix}${command} <text>`,
        `*Lang flag:* ${prefix}tts --lang=sw <text>`,
        `*Languages:* en, sw, fr, es, de, ar, hi, zh`,
        `*Example:* ${prefix}tts Hello world`,
    ]));

    let lang = 'en';
    let msg = input;
    const langMatch = input.match(/^--lang=(\w+)\s+/i);
    if (langMatch) { lang = LANG_MAP[langMatch[1]] || 'en'; msg = input.slice(langMatch[0].length); }

    await reply(S('⏳ Generating Speech...', [`*Text:* ${msg.slice(0, 80)}${msg.length > 80 ? '...' : ''}`, `*Language:* ${lang}`]));

    try {
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=tw-ob&q=${encodeURIComponent(msg.slice(0, 200))}`;
        await conn.sendMessage(m.chat, {
            audio: { url },
            mimetype: 'audio/mpeg',
            ptt: false,
        }, { quoted: m });
    } catch (e) {
        try {
            const res = await axios.get('https://apiskeith.top/tools/tts', { params: { text: msg, lang }, timeout: 30000, responseType: 'arraybuffer' });
            await conn.sendMessage(m.chat, { audio: Buffer.from(res.data), mimetype: 'audio/mpeg', ptt: false }, { quoted: m });
        } catch (e2) {
            return reply(S('⚠️ TTS Failed', [`*Reason:* ${e2.message}`, `*Tip:* Try a shorter text or different language`]));
        }
    }
};

eagleplug.help = ['tts'];
eagleplug.tags = ['tool'];
eagleplug.command = ['tts', 'speak', 'texttospeech'];
module.exports = eagleplug;
