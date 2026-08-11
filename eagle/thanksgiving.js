const { generateWAMessageFromContent } = require('@whiskeysockets/baileys');

// ─── Button helper ───────────────────────────────────────────────────────────
const sendButtons = async (conn, chat, quoted, body, buttons, footer = '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃') => {
    const msg = generateWAMessageFromContent(chat, {
        viewOnceMessage: { message: {
            messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
            interactiveMessage: {
                body: { text: body }, footer: { text: footer },
                nativeFlowMessage: { buttons },
            },
        }},
    }, { quoted });
    await conn.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id });
};

// ─── Themes ──────────────────────────────────────────────────────────────────
const themes = {
    purple: {
        emoji: '💜', label: '𝙿𝚄𝚁𝙿𝙻𝙴',
        border: '━', corner: '💜', accent: '🔮',
        frame: (title, msg, sender, botName) =>
            `💜━━━━━━━━━━━━━━━━━━━━━━💜\n` +
            `🔮  *${title}*  🔮\n` +
            `💜━━━━━━━━━━━━━━━━━━━━━━💜\n\n` +
            `${msg}\n\n` +
            `💜━━━━━━━━━━━━━━━━━━━━━━💜\n` +
            `🌸 From: *${sender}*\n` +
            `🔮 Powered by *${botName}*\n` +
            `💜━━━━━━━━━━━━━━━━━━━━━━💜`,
        quotes: [
            `Gratitude turns what we have into enough. Thank you for being a part of my enough. 💜`,
            `Not all gifts come wrapped. Some come as people — steady, kind, irreplaceable. Thank you. 🔮`,
            `The quiet ways you show up for me matter more than you know. From the bottom of my heart — thank you. 💜`,
            `Thankfulness is a language the heart speaks fluently. Mine speaks your name every single day. 🌸`,
        ],
    },
    neon: {
        emoji: '⚡', label: '𝙽𝙴𝙾𝙽',
        frame: (title, msg, sender, botName) =>
            `⚡🌟━━━━━━━━━━━━━━━━━━⚡🌟\n` +
            `💥  *${title}*  💥\n` +
            `⚡🌟━━━━━━━━━━━━━━━━━━⚡🌟\n\n` +
            `${msg}\n\n` +
            `⚡🌟━━━━━━━━━━━━━━━━━━⚡🌟\n` +
            `🔥 From: *${sender}*\n` +
            `💡 Powered by *${botName}*\n` +
            `⚡🌟━━━━━━━━━━━━━━━━━━⚡🌟`,
        quotes: [
            `You light up my world brighter than any neon sign. Thank you for your glow. ⚡`,
            `Electric. Vivid. Impossible to ignore. That's exactly what your kindness has been to me. 🌟`,
            `You are the neon in a world of dim lighting. Thank you for shining on me. 💥`,
            `Gratitude hits different when it's real. Mine for you is turned all the way up. ⚡🌟`,
        ],
    },
    noel: {
        emoji: '🎄', label: '𝙽𝙾𝙴𝙻',
        frame: (title, msg, sender, botName) =>
            `🎄❄️━━━━━━━━━━━━━━━━━━🎄❄️\n` +
            `🎅  *${title}*  🎁\n` +
            `🎄❄️━━━━━━━━━━━━━━━━━━🎄❄️\n\n` +
            `${msg}\n\n` +
            `🎄❄️━━━━━━━━━━━━━━━━━━🎄❄️\n` +
            `⭐ From: *${sender}*\n` +
            `🎁 Powered by *${botName}*\n` +
            `🎄❄️━━━━━━━━━━━━━━━━━━🎄❄️`,
        quotes: [
            `The best gift this season was you — your warmth, your kindness, your presence. Thank you. 🎄`,
            `Like a star on top of a Christmas tree — you make everything around you brighter. 🌟`,
            `The spirit of giving lives in people like you. Thank you for what you've given me. 🎁`,
            `Warm as candlelight, steady as snow — your kindness is a gift I'll carry all year. ❄️`,
        ],
    },
    metallic: {
        emoji: '⚙️', label: '𝙼𝙴𝚃𝙰𝙻𝙻𝙸𝙲',
        frame: (title, msg, sender, botName) =>
            `◈══════════════════════════◈\n` +
            `⚙️  *${title}*  🔩\n` +
            `◈══════════════════════════◈\n\n` +
            `${msg}\n\n` +
            `◈══════════════════════════◈\n` +
            `🔧 From: *${sender}*\n` +
            `⚙️ Powered by *${botName}*\n` +
            `◈══════════════════════════◈`,
        quotes: [
            `Like tempered steel — your support is strong, reliable, and built to last. Thank you. ⚙️`,
            `Solid. Dependable. Forged by loyalty. That's what you've been to me. Thank you. 🔩`,
            `The strongest structures are built on gratitude. I'm grateful you're my foundation. 🔧`,
            `You don't rust, you don't bend, you don't break. You're irreplaceable. Thank you. ◈`,
        ],
    },
    devil: {
        emoji: '😈', label: '𝙳𝙴𝚅𝙸𝙻',
        frame: (title, msg, sender, botName) =>
            `🔥😈━━━━━━━━━━━━━━━━━━😈🔥\n` +
            `💀  *${title}*  💀\n` +
            `🔥😈━━━━━━━━━━━━━━━━━━😈🔥\n\n` +
            `${msg}\n\n` +
            `🔥😈━━━━━━━━━━━━━━━━━━😈🔥\n` +
            `🖤 From: *${sender}*\n` +
            `🔥 Powered by *${botName}*\n` +
            `🔥😈━━━━━━━━━━━━━━━━━━😈🔥`,
        quotes: [
            `They say the devil's in the details. Well, the details of our bond are sinfully good. Thank you. 😈`,
            `Hellishly thankful for you. You've been a force — dark, powerful, unforgettable. 🔥`,
            `Not all angels have wings. Some wear horns and show up for you anyway. That's you. 💀`,
            `The fiercest gratitude burns the hottest. Mine for you is an inferno. 🖤🔥`,
        ],
    },
    impressive: {
        emoji: '👑', label: '𝙸𝙼𝙿𝚁𝙴𝚂𝚂𝙸𝚅𝙴',
        frame: (title, msg, sender, botName) =>
            `✨👑✦━━━━━━━━━━━━━━━━✦👑✨\n` +
            `💎  *${title}*  💎\n` +
            `✨👑✦━━━━━━━━━━━━━━━━✦👑✨\n\n` +
            `${msg}\n\n` +
            `✨👑✦━━━━━━━━━━━━━━━━✦👑✨\n` +
            `🌟 From: *${sender}*\n` +
            `👑 Powered by *${botName}*\n` +
            `✨👑✦━━━━━━━━━━━━━━━━✦👑✨`,
        quotes: [
            `Royalty isn't born — it's proven through grace and loyalty. You've proven it. Thank you. 👑`,
            `Impressive doesn't cover it. You've been extraordinary. Genuinely, sincerely — thank you. ✨`,
            `Diamond-quality gratitude for a diamond-quality person. You deserve every sparkling thing. 💎`,
            `Some people elevate every room they enter. You elevated my life. I'm endlessly thankful. 🌟`,
        ],
    },
    snow: {
        emoji: '❄️', label: '𝚂𝙽𝙾𝚆',
        frame: (title, msg, sender, botName) =>
            `❄️🌨━━━━━━━━━━━━━━━━━━🌨❄️\n` +
            `⛄  *${title}*  ☃️\n` +
            `❄️🌨━━━━━━━━━━━━━━━━━━🌨❄️\n\n` +
            `${msg}\n\n` +
            `❄️🌨━━━━━━━━━━━━━━━━━━🌨❄️\n` +
            `🤍 From: *${sender}*\n` +
            `❄️ Powered by *${botName}*\n` +
            `❄️🌨━━━━━━━━━━━━━━━━━━🌨❄️`,
        quotes: [
            `Like fresh snow — your kindness covers everything cold and makes it beautiful. Thank you. ❄️`,
            `Pure. Quiet. Perfectly timed. That's how your support has always felt. 🌨`,
            `Snow turns the world into something new. So did you. I'm grateful for that. ⛄`,
            `Cool, crisp and completely unforgettable. That's what you are to me. Thank you. 🤍`,
        ],
    },
    water: {
        emoji: '🌊', label: '𝚆𝙰𝚃𝙴𝚁',
        frame: (title, msg, sender, botName) =>
            `🌊💧━━━━━━━━━━━━━━━━━━💧🌊\n` +
            `🐋  *${title}*  🐚\n` +
            `🌊💧━━━━━━━━━━━━━━━━━━💧🌊\n\n` +
            `${msg}\n\n` +
            `🌊💧━━━━━━━━━━━━━━━━━━💧🌊\n` +
            `🔵 From: *${sender}*\n` +
            `🌊 Powered by *${botName}*\n` +
            `🌊💧━━━━━━━━━━━━━━━━━━💧🌊`,
        quotes: [
            `Like water — your presence is life-giving, adaptable, and absolutely essential. Thank you. 🌊`,
            `You flow into the cracks where everything else breaks and fill them perfectly. Thank you. 💧`,
            `Deep, vast, and full of hidden wonders — exactly how my gratitude for you feels. 🐋`,
            `Still waters run deep. So does my thankfulness for you. 🔵`,
        ],
    },
    thunder: {
        emoji: '⚡', label: '𝚃𝙷𝚄𝙽𝙳𝙴𝚁',
        frame: (title, msg, sender, botName) =>
            `⚡🌩━━━━━━━━━━━━━━━━━━🌩⚡\n` +
            `🌪️  *${title}*  ⛈️\n` +
            `⚡🌩━━━━━━━━━━━━━━━━━━🌩⚡\n\n` +
            `${msg}\n\n` +
            `⚡🌩━━━━━━━━━━━━━━━━━━🌩⚡\n` +
            `🌑 From: *${sender}*\n` +
            `⚡ Powered by *${botName}*\n` +
            `⚡🌩━━━━━━━━━━━━━━━━━━🌩⚡`,
        quotes: [
            `You hit different. Like thunder — loud, powerful, impossible to ignore. Thank you. ⚡`,
            `Some forces of nature change the landscape. You changed mine. I'm grateful for the storm. 🌩`,
            `You cracked the sky open and let the light through. Thunderously thankful for you. 🌪️`,
            `Every thunderstorm clears the air. You've cleared mine more than once. Thank you. ⛈️`,
        ],
    },
    ice: {
        emoji: '🧊', label: '𝙸𝙲𝙴',
        frame: (title, msg, sender, botName) =>
            `🧊❄━━━━━━━━━━━━━━━━━━━━❄🧊\n` +
            `🌬️  *${title}*  🥶\n` +
            `🧊❄━━━━━━━━━━━━━━━━━━━━❄🧊\n\n` +
            `${msg}\n\n` +
            `🧊❄━━━━━━━━━━━━━━━━━━━━❄🧊\n` +
            `🩵 From: *${sender}*\n` +
            `🧊 Powered by *${botName}*\n` +
            `🧊❄━━━━━━━━━━━━━━━━━━━━❄🧊`,
        quotes: [
            `Ice-cold composure, ice-cold style — but warm where it counts. Thank you for that warmth. 🧊`,
            `Crystalline. Perfect. Rare. That's what your loyalty has been to me. ❄`,
            `They say ice doesn't lie — and honestly, neither does my gratitude for you. 🌬️`,
            `You stayed cool when everything was chaos. I'll never forget that. Thank you. 🩵`,
        ],
    },
    matrix: {
        emoji: '💚', label: '𝙼𝙰𝚃𝚁𝙸𝚇',
        frame: (title, msg, sender, botName) =>
            `💚01━━━━━━━━━━━━━━━━━━━━10💚\n` +
            `🖥️  *${title}*  📟\n` +
            `💚01━━━━━━━━━━━━━━━━━━━━10💚\n\n` +
            `${msg}\n\n` +
            `💚01━━━━━━━━━━━━━━━━━━━━10💚\n` +
            `🟢 From: *${sender}*\n` +
            `💚 Powered by *${botName}*\n` +
            `💚01━━━━━━━━━━━━━━━━━━━━10💚`,
        quotes: [
            `In a world of code and noise, your loyalty was the one signal that never dropped. Thank you. 💚`,
            `Some people are glitches in the system — rare, unexplainable, wonderful. That's you. 🖥️`,
            `Behind every great system is an even greater human. Thank you for running mine. 📟`,
            `They say the matrix has you. Well, my gratitude for you has no limits. 🟢`,
        ],
    },
    silver: {
        emoji: '🥈', label: '𝚂𝙸𝙻𝚅𝙴𝚁',
        frame: (title, msg, sender, botName) =>
            `🔘◈━━━━━━━━━━━━━━━━━━━━◈🔘\n` +
            `✦  *${title}*  ✦\n` +
            `🔘◈━━━━━━━━━━━━━━━━━━━━◈🔘\n\n` +
            `${msg}\n\n` +
            `🔘◈━━━━━━━━━━━━━━━━━━━━◈🔘\n` +
            `⚪ From: *${sender}*\n` +
            `🥈 Powered by *${botName}*\n` +
            `🔘◈━━━━━━━━━━━━━━━━━━━━◈🔘`,
        quotes: [
            `Silver lining, silver tongue, silver soul — that's you. Thank you for everything. 🥈`,
            `Not everything valuable is gold. Silver endures, withstands, and stays beautiful. Like you. 🔘`,
            `Understated elegance. Quiet strength. Timeless grace. You've given me all three. Thank you. ✦`,
            `Some bonds are forged in silver — flexible, strong, and built to last. Ours is one. ⚪`,
        ],
    },
    light: {
        emoji: '☀️', label: '𝙻𝙸𝙶𝙷𝚃',
        frame: (title, msg, sender, botName) =>
            `☀️🌟━━━━━━━━━━━━━━━━━━━━🌟☀️\n` +
            `✨  *${title}*  🌈\n` +
            `☀️🌟━━━━━━━━━━━━━━━━━━━━🌟☀️\n\n` +
            `${msg}\n\n` +
            `☀️🌟━━━━━━━━━━━━━━━━━━━━🌟☀️\n` +
            `💛 From: *${sender}*\n` +
            `☀️ Powered by *${botName}*\n` +
            `☀️🌟━━━━━━━━━━━━━━━━━━━━🌟☀️`,
        quotes: [
            `You were the light at the end of every dark tunnel I walked through. Thank you. ☀️`,
            `Gratitude is just love with its eyes open. Mine, wide open, pointed at you. 🌟`,
            `Light doesn't ask permission to illuminate — and your kindness never did either. Thank you. ✨`,
            `The world is softer with you in it. Thank you for your light. 🌈`,
        ],
    },
};

const THEME_KEYS = Object.keys(themes);
const PER_PAGE = 5;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const buildMenuPage = (page, prefix) => {
    const totalPages = Math.ceil(THEME_KEYS.length / PER_PAGE);
    const start = page * PER_PAGE;
    const slice = THEME_KEYS.slice(start, start + PER_PAGE);

    const body =
        `╭─❒ 𝚃𝙷𝙰𝙽𝙺𝚂𝙶𝙸𝚅𝙸𝙽𝙶 𝙼𝙴𝙽𝚄 (Page ${page + 1}/${totalPages})\n` +
        slice.map(k => `│⭔ ${themes[k].label}`).join('\n') +
        `\n╰❒\n\n` +
        `_Tap a theme or type:_\n` +
        `*${prefix}thanks purple [your message]*\n` +
        `_Message is optional — a quote is used if omitted._`;

    const buttons = slice.map(k => ({
        name: 'quick_reply',
        buttonParamsJson: JSON.stringify({
            display_text: `${themes[k].emoji} ${k.charAt(0).toUpperCase() + k.slice(1)}`,
            id: `${prefix}thanks ${k}`,
        }),
    }));

    if (page > 0) buttons.push({
        name: 'quick_reply',
        buttonParamsJson: JSON.stringify({ display_text: `⬅️ Back (${page}/${totalPages})`, id: `${prefix}thanksmenu page${page - 1}` }),
    });
    if (page < totalPages - 1) buttons.push({
        name: 'quick_reply',
        buttonParamsJson: JSON.stringify({ display_text: `➡️ Next (${page + 2}/${totalPages})`, id: `${prefix}thanksmenu page${page + 1}` }),
    });

    return { body, buttons };
};

// ─── Main plugin ─────────────────────────────────────────────────────────────
let eagleplug = async (m, { conn, args, reply, prefix, command }) => {

    const botName = global.botname || '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃';
    const senderName = m.pushName || 'Someone Special';
    const thumbnail = 'https://files.catbox.moe/xwugjv.jpg';

    // ── Paginated menu navigation ─────────────────────────────────────────────
    if (command === 'thanksmenu') {
        const pageArg = args[0]?.replace('page', '');
        const page = Math.max(0, Math.min(parseInt(pageArg) || 0, Math.ceil(THEME_KEYS.length / PER_PAGE) - 1));
        const { body, buttons } = buildMenuPage(page, prefix);
        return await sendButtons(conn, m.chat, m, body, buttons, `${themes[THEME_KEYS[0]].emoji} Thanksgiving • 𝐙𝐘𝐍𝐄𝐗-𝐌𝐃`);
    }

    const themeKey = args[0]?.toLowerCase();

    // ── Show menu if no valid theme ───────────────────────────────────────────
    if (!themeKey || !themes[themeKey]) {
        const { body, buttons } = buildMenuPage(0, prefix);
        return await sendButtons(conn, m.chat, m, body, buttons, `🙏 Thanksgiving • 𝐙𝐘𝐍𝐄𝐗-𝐌𝐃`);
    }

    // ── Generate themed card ──────────────────────────────────────────────────
    const theme = themes[themeKey];
    const customMsg = args.slice(1).join(' ').trim();
    const message = customMsg || pick(theme.quotes);
    const title = customMsg ? '𝐓𝐇𝐀𝐍𝐊 𝐘𝐎𝐔' : '𝐓𝐇𝐀𝐍𝐊𝐒𝐆𝐈𝐕𝐈𝐍𝐆';

    const card = theme.frame(title, message, senderName, botName);

    // Resolve @mention for "sending to" someone
    const mentioned = m.mentionedJid?.[0] || m.quoted?.sender;

    await conn.sendMessage(m.chat, {
        text: card,
        contextInfo: {
            mentionedJid: mentioned ? [mentioned] : [],
            externalAdReply: {
                title: `${theme.emoji} ${themeKey.charAt(0).toUpperCase() + themeKey.slice(1)} Thanksgiving`,
                body: `𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 • Thanksgiving`,
                thumbnailUrl: thumbnail,
                sourceUrl: '',
                mediaType: 1,
                renderLargerThumbnail: false,
            },
        },
    }, { quoted: m });

    await conn.sendMessage(m.chat, { react: { text: theme.emoji, key: m.key } });
};

eagleplug.command = [
    'thanks', 'thanksgiving', 'thanxgiving', 'thankyou', 'thanksmenu',
    ...THEME_KEYS.map(k => `thanks${k}`),
];
eagleplug.tags = ['creative'];
eagleplug.help = ['thanks [theme] [message]', 'thanks purple', 'thanks neon Thank you so much!'];

module.exports = eagleplug;
