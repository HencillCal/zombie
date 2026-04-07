const axios = require('axios');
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
        if (!text) return reply(`🌐 Usage: ${prefix}setlang <language>\nExample: ${prefix}setlang sw\n\nSupported: ${Object.keys(langCodes).filter(k => k.length > 2).join(', ')}`);
        const lang = langCodes[text.toLowerCase()];
        if (!lang) return reply(`❌ Unknown language: ${text}`);
        setUserSetting(sender, 'lang', lang);
        return reply(`✅ Your default translation language set to *${text}* (${lang})`);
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
        return reply(`🌐 *Translate*\nUsage: ${prefix}${command} [lang] <text>\nOr reply to a message with ${prefix}${command}\n\nExample: ${prefix}${command} sw Hello how are you\nSet default: ${prefix}setlang sw`);
    }

    try {
        const res = await axios.get('https://apiskeith.top/translate', { params: { text: sourceText, lang: targetLang }, timeout: 20000 });
        const result = res.data?.result;
        if (!result?.translatedText) return reply('⚠️ Translation failed, try again.');
        return reply(`🌐 *Translation*\n\n📝 Original: _${result.originalText}_\n🔤 Translated (${result.targetLanguage}): *${result.translatedText}*\n\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`);
    } catch (e) {
        return reply(`⚠️ Error: ${e.message}`);
    }
};

eagleplug.help = ['translate'];
eagleplug.tags = ['tool'];
eagleplug.command = ['translate', 'tr', 'setlang'];
module.exports = eagleplug;
