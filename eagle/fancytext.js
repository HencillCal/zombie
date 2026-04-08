const fancy = require('../library/fancy');

const STYLES_PER_PAGE = 6;
const TOTAL_STYLES = 33;
const DEFAULT_TEXT = 'Zynex MD';

function applyStyle(idx, text) {
    if (idx === 33) return '𝔉𝔩𝔲𝔵𝔦𝔬𝔫-𝔵𝔪𝔡';
    return fancy.apply(fancy[idx], text);
}

function buildAllList(text) {
    let msg = `*🔤 Fancy Text*\n\n`;
    for (let i = 0; i < TOTAL_STYLES; i++) {
        msg += `*${i + 1}.* ${applyStyle(i, text)}\n`;
    }
    msg += `\n> *pfancy 5 ${text}* to pick style 5`;
    return msg;
}

let eagleplug = async (m, { conn, args, prefix, command, reply, generateWAMessageFromContent, proto }) => {

    if (command === 'fancymenu_page') {
        const pageNum = parseInt(args[args.length - 1]);
        const pageText = args.slice(0, -1).join(' ');
        const page = isNaN(pageNum) ? 0 : pageNum;
        return showFancyMenu(m, conn, pageText || DEFAULT_TEXT, page, generateWAMessageFromContent, proto, prefix);
    }

    if (command === 'fancymenu') {
        const text = args.join(' ').trim() || DEFAULT_TEXT;
        return showFancyMenu(m, conn, text, 0, generateWAMessageFromContent, proto, prefix);
    }

    const firstArg = args[0];
    const styleNum = parseInt(firstArg);

    if (!isNaN(styleNum) && args.length > 1) {
        const actualText = args.slice(1).join(' ');
        if (styleNum < 1 || styleNum > TOTAL_STYLES) {
            return reply(`❌ Style number must be between *1* and *${TOTAL_STYLES}*.`);
        }
        const styled = applyStyle(styleNum - 1, actualText);
        return reply(styled);
    }

    const text = args.join(' ').trim() || DEFAULT_TEXT;
    return reply(buildAllList(text));
};

async function showFancyMenu(m, conn, text, page, generateWAMessageFromContent, proto, prefix) {
    const totalPages = Math.ceil(TOTAL_STYLES / STYLES_PER_PAGE);
    const start = page * STYLES_PER_PAGE;
    const end = Math.min(start + STYLES_PER_PAGE, TOTAL_STYLES);

    let bodyText = `*🔤 Fancy Text* — Page ${page + 1}/${totalPages}\n\n`;
    for (let i = start; i < end; i++) {
        bodyText += `*${i + 1}.* ${applyStyle(i, text)}\n`;
    }
    bodyText += `\nTap a button to copy that style`;

    const buttons = [];
    for (let i = start; i < end; i++) {
        buttons.push({
            name: 'quick_reply',
            buttonParamsJson: JSON.stringify({
                display_text: `${i + 1}`,
                id: `${prefix}fancy ${i + 1} ${text}`
            })
        });
    }

    if (page > 0) {
        buttons.push({
            name: 'quick_reply',
            buttonParamsJson: JSON.stringify({
                display_text: `◀ Prev`,
                id: `${prefix}fancymenu_page ${text} ${page - 1}`
            })
        });
    }
    if (page < totalPages - 1) {
        buttons.push({
            name: 'quick_reply',
            buttonParamsJson: JSON.stringify({
                display_text: `Next ▶`,
                id: `${prefix}fancymenu_page ${text} ${page + 1}`
            })
        });
    }

    const msg = generateWAMessageFromContent(m.chat, {
        viewOnceMessage: {
            message: {
                interactiveMessage: {
                    body: { text: bodyText },
                    footer: { text: `Zynex-MD • ${TOTAL_STYLES} Styles` },
                    header: { hasMediaAttachment: false },
                    nativeFlowMessage: { buttons }
                }
            }
        }
    }, { userJid: conn.user.jid, quoted: m });

    await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
}

eagleplug.command = ['fancy', 'fancytext', 'fancymenu', 'fancymenu_page'];
eagleplug.description = 'Convert text into 33 different fancy unicode styles';
eagleplug.emoji = '🔤';
eagleplug.category = 'tools';

module.exports = eagleplug;
