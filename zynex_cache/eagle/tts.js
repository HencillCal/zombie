const fetch = require('node-fetch');

const LANGS = {
    'en': 'en-US', 'sw': 'sw', 'fr': 'fr-FR', 'de': 'de-DE',
    'es': 'es-ES', 'it': 'it-IT', 'pt': 'pt-BR', 'ar': 'ar',
    'hi': 'hi-IN', 'zh': 'zh-CN', 'ja': 'ja-JP', 'ko': 'ko-KR',
    'ru': 'ru-RU', 'tr': 'tr-TR', 'pl': 'pl-PL', 'nl': 'nl-NL',
};

let eagleplug = async (m, { conn, reply, text, args }) => {
    if (!text) {
        return reply(
            `🔊 *Text-to-Speech*\n\n` +
            `*Usage:* .tts <text>\n` +
            `*With lang:* .tts en|Hello World\n\n` +
            `*Supported langs:* ${Object.keys(LANGS).join(', ')}\n\n` +
            `*Example:* .tts sw|Habari yako`
        );
    }

    let lang = 'en';
    let message = text;

    if (text.includes('|')) {
        const [l, ...rest] = text.split('|');
        const trimmedLang = l.trim().toLowerCase();
        if (LANGS[trimmedLang]) {
            lang = trimmedLang;
            message = rest.join('|').trim();
        }
    }

    if (!message) return reply('❌ Please provide text to convert.');

    try {
        reply('⏳ Converting text to speech...');

        const res = await fetch('https://api.soundoftext.com/sounds', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                engine: 'Google',
                data: { text: message, voice: LANGS[lang] || 'en-US' },
            }),
        });

        const json = await res.json();
        if (!json.success || !json.id) throw new Error('TTS generation failed');

        await new Promise(r => setTimeout(r, 2000));

        const statusRes = await fetch(`https://api.soundoftext.com/sounds/${json.id}`);
        const status = await statusRes.json();

        if (status.status !== 'Done' || !status.location) {
            throw new Error('Audio not ready, try again in a moment.');
        }

        await conn.sendMessage(m.chat, {
            audio: { url: status.location },
            mimetype: 'audio/mpeg',
            ptt: false,
        }, { quoted: m });
    } catch (e) {
        reply(`❌ TTS failed: ${e.message}`);
    }
};

eagleplug.command = ['tts', 'texttospeech', 'speak'];
eagleplug.tags = ['tool'];
eagleplug.help = ['tts <text>', 'tts <lang>|<text>'];

module.exports = eagleplug;
