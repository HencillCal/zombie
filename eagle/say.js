const fetch = require('node-fetch');

const TTS_LANGS = {
    'en': 'en-US', 'sw': 'sw', 'fr': 'fr-FR', 'de': 'de-DE',
    'es': 'es-ES', 'it': 'it-IT', 'pt': 'pt-BR', 'ar': 'ar',
    'hi': 'hi-IN', 'zh': 'zh-CN', 'ja': 'ja-JP', 'ko': 'ko-KR',
    'ru': 'ru-RU', 'tr': 'tr-TR', 'pl': 'pl-PL', 'nl': 'nl-NL',
};

let eagleplug = async (m, { conn, command, text, reply, isOwner, isAdmins, isBotAdmins, prefix }) => {
    if (!isOwner && !isAdmins) return reply(global.mess.admin);

    // ── psay ─────────────────────────────────────────────────────────────────
    if (command === 'say' || command === 'repeat') {
        const msg = text || (m.quoted ? m.quoted.text || m.quoted.caption : null);
        if (!msg) return reply(
            `🗣️ *Say Command*\n\n` +
            `• *${prefix}say* <text> — bot sends your text\n` +
            `• Reply to a message + *${prefix}say* — repeats that message\n` +
            `• *${prefix}sayme* <text> — styled announcement\n` +
            `• *${prefix}saytt* <text> — say it as voice\n\n` +
            `_Example:_ ${prefix}say Hello everyone!`
        );

        // Try to delete the original command message silently (looks organic)
        if (isBotAdmins || !m.isGroup) {
            await conn.sendMessage(m.chat, { delete: m.key }).catch(() => {});
        }

        await conn.sendMessage(m.chat, { text: msg }, { quoted: undefined });
    }

    // ── psayme ────────────────────────────────────────────────────────────────
    if (command === 'sayme' || command === 'announce') {
        if (!text) return reply(`Usage: *${prefix}sayme* <message>`);

        await conn.sendMessage(m.chat, {
            text:
                `━━━━━━━━━━━━━━━━━━━━━\n` +
                `📢 *${text}*\n` +
                `━━━━━━━━━━━━━━━━━━━━━`,
        }, { quoted: m });
    }

    // ── psaytt ────────────────────────────────────────────────────────────────
    if (command === 'saytt' || command === 'saytts') {
        if (!text) return reply(`Usage: *${prefix}saytt* <text> OR *${prefix}saytt* sw|Habari yako`);

        let lang = 'en';
        let message = text;

        if (text.includes('|')) {
            const [l, ...rest] = text.split('|');
            const trimmedLang = l.trim().toLowerCase();
            if (TTS_LANGS[trimmedLang]) {
                lang = trimmedLang;
                message = rest.join('|').trim();
            }
        }

        if (!message) return reply('❌ Please provide text after the language code.');

        try {
            await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

            const res = await fetch('https://api.soundoftext.com/sounds', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    engine: 'Google',
                    data: { text: message, voice: TTS_LANGS[lang] || 'en-US' },
                }),
            });

            const json = await res.json();
            if (!json.success || !json.id) throw new Error('TTS generation failed');

            await new Promise(r => setTimeout(r, 2000));

            const statusRes = await fetch(`https://api.soundoftext.com/sounds/${json.id}`);
            const status = await statusRes.json();
            if (status.status !== 'Done' || !status.location) throw new Error('Audio not ready, try again.');

            // Delete original command silently then send audio clean
            if (isBotAdmins || !m.isGroup) {
                await conn.sendMessage(m.chat, { delete: m.key }).catch(() => {});
            }

            await conn.sendMessage(m.chat, {
                audio: { url: status.location },
                mimetype: 'audio/mpeg',
                ptt: true,
            }, { quoted: m });

            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
        } catch (e) {
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
            reply(`❌ Voice failed: ${e.message}`);
        }
    }
};

eagleplug.command = ['say', 'repeat', 'sayme', 'announce', 'saytt', 'saytts'];
eagleplug.tags = ['misc'];
eagleplug.help = [
    'say <text | reply to msg>',
    'sayme <text>',
    'saytt <text>  or  saytt sw|Habari',
];

module.exports = eagleplug;
