const axios = require('axios');
const { S } = require('../library/lib/style');
const { getUserSetting, setUserSetting } = require('../library/lib/userdb');

const langCodes = {
    english: 'en', en: 'en', swahili: 'sw', sw: 'sw', french: 'fr', fr: 'fr',
    spanish: 'es', es: 'es', arabic: 'ar', ar: 'ar', hindi: 'hi', hi: 'hi',
    portuguese: 'pt', pt: 'pt', german: 'de', de: 'de', chinese: 'zh', zh: 'zh',
    japanese: 'ja', ja: 'ja', korean: 'ko', ko: 'ko', russian: 'ru', ru: 'ru',
    italian: 'it', it: 'it'
};

let eagleplug = async (m, { reply, text, command, prefix, sender, quoted }) => {
    if (command === 'setlang') {
        if (!text) return reply(S('🌐 Set Language', [
            `*Usage:* ${prefix}setlang <language>`,
            `*Example:* ${prefix}setlang sw`,
            `*Supported:* ${Object.keys(langCodes).filter(k => k.length > 2).join(', ')}`,
        ]));
        const lang = langCodes[text.toLowerCase()];
        if (!lang) return reply(S('⚠️ Unknown Language', [`*Input:* ${text}`]));
        setUserSetting(sender, 'lang', lang);
        return reply(S('✅ Language Set', [
            `*Language:* ${text}`,
            `*Code:* ${lang}`,
        ]));
    }

    let targetLang, sourceText;
    const savedLang = getUserSetting(sender, 'lang') || 'en';

    if (text) {
        const parts = text.split(' ');
        const possibleLang = langCodes[parts[0].toLowerCase()];
        if (possibleLang && parts.length > 1) {
            targetLang = possibleLang;
            sourceText = parts.slice(1).join(' ');
        } else {
            targetLang = savedLang;
            sourceText = text;
        }
    } else if (quoted?.text) {
        targetLang = savedLang;
        sourceText = quoted.text;
    } else {
        return reply(S('🌐 Translate', [
            `*Usage:* ${prefix}${command} [lang] <text>`,
            `*Example:* ${prefix}${command} sw Hello how are you`,
            `*Set Default:* ${prefix}setlang sw`,
            `*Or:* Reply to a message with ${prefix}${command}`,
        ]));
    }

    try {
        const res = await axios.get('https://apiskeith.top/translate', { params: { text: sourceText, lang: targetLang }, timeout: 20000 });
        const result = res.data?.result;
        if (!result?.translatedText) return reply(S('⚠️ Translate Error', ['*Reason:* Translation failed, try again.']));
        return reply(S('🌐 Translation', [
            `*Original:* ${result.originalText}`,
            `*Language:* ${result.targetLanguage}`,
            `*Translated:* ${result.translatedText}`,
        ]));
    } catch (e) {
        return reply(S('⚠️ Translate Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['translate'];
eagleplug.tags = ['tool'];
eagleplug.command = ['translate', 'tr', 'setlang'];
module.exports = eagleplug;
