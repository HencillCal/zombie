const axios = require('axios');
const { S } = require('../library/lib/style');

const LANG_CODES = {
    en: 'en', sw: 'sw', fr: 'fr', es: 'es', de: 'de', ar: 'ar', hi: 'hi', zh: 'zh', pt: 'pt', ru: 'ru',
    japanese: 'ja', korean: 'ko', italian: 'it', dutch: 'nl', turkish: 'tr',
    swahili: 'sw', english: 'en', french: 'fr', spanish: 'es', arabic: 'ar',
};

const translate = async (text, target, source = 'auto') => {
    const res = await axios.get('https://api.mymemory.translated.net/get', {
        params: { q: text.slice(0, 500), langpair: `${source}|${target}` }, timeout: 15000,
    });
    const t = res.data?.responseData?.translatedText;
    if (!t || t === text) throw new Error('Translation failed');
    return t;
};

let eagleplug = async (m, { conn, reply, command, q, args, prefix }) => {
    const inputText = m.quoted?.text || m.quoted?.body || q;

    // ── trt (translate to target lang) ───────────────────────────────
    if (command === 'trt') {
        if (!args[0] || !inputText.replace(args[0], '').trim()) return reply(S('🌐 Translate', [
            `*Usage:* ${prefix}trt <lang> <text>`,
            `*Or:* Reply to message with ${prefix}trt <lang>`,
            `*Example:* ${prefix}trt sw Hello world`,
            `*Langs:* en, sw, fr, es, de, ar, hi, zh`,
        ]));
        const lang = LANG_CODES[args[0].toLowerCase()] || args[0];
        const text = m.quoted?.text || args.slice(1).join(' ');
        if (!text) return reply(S('⚠️ No text', [`*Usage:* Reply to a message with ${prefix}trt ${lang}`]));
        await reply(S('⏳ Translating...', []));
        try {
            const result = await translate(text, lang);
            return reply(S(`🌐 Translation`, [`*Original:* ${text.slice(0, 200)}`, `*Translated:* ${result}`, `*Language:* ${lang.toUpperCase()}`]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── swntoen / swtoen / stoeng (Swahili → English) ────────────────
    if (['swntoen', 'swtoen', 'stoeng'].includes(command)) {
        const text = m.quoted?.text || q;
        if (!text) return reply(S('🌐 Swahili → English', [`*Usage:* ${prefix}${command} <swahili text>`, `*Or:* Reply to a Swahili message`]));
        await reply(S('⏳ Translating...', []));
        try {
            const result = await translate(text, 'en', 'sw');
            return reply(S('🌐 Swahili → English', [`*Swahili:* ${text.slice(0, 200)}`, `*English:* ${result}`]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── entosw / engtos / kiswahili (English → Swahili) ──────────────
    if (['entosw', 'engtos', 'kiswahili'].includes(command)) {
        const text = m.quoted?.text || q;
        if (!text) return reply(S('🌐 English → Swahili', [`*Usage:* ${prefix}${command} <english text>`, `*Or:* Reply to an English message`]));
        await reply(S('⏳ Translating...', []));
        try {
            const result = await translate(text, 'sw', 'en');
            return reply(S('🌐 English → Swahili', [`*English:* ${text.slice(0, 200)}`, `*Kiswahili:* ${result}`]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── english (auto-detect → English) ──────────────────────────────
    if (command === 'english') {
        const text = m.quoted?.text || q;
        if (!text) return reply(S('🌐 Translate to English', [`*Usage:* ${prefix}english <text> or reply to a message`]));
        await reply(S('⏳ Translating...', []));
        try {
            const result = await translate(text, 'en');
            return reply(S('🌐 Translated to English', [`*Original:* ${text.slice(0, 200)}`, `*English:* ${result}`]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }
};

eagleplug.help = ['translate2'];
eagleplug.tags = ['utility'];
eagleplug.command = ['trt', 'swntoen', 'swtoen', 'stoeng', 'entosw', 'engtos', 'kiswahili', 'english'];
module.exports = eagleplug;
