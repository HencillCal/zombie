const { generateWAMessageFromContent } = require('@whiskeysockets/baileys');

const sendButtons = async (conn, chat, quoted, bodyText, buttons, footer = '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃') => {
    const msg = generateWAMessageFromContent(chat, {
        viewOnceMessage: {
            message: {
                messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                interactiveMessage: {
                    body: { text: bodyText },
                    footer: { text: footer },
                    nativeFlowMessage: { buttons },
                },
            },
        },
    }, { quoted });
    await conn.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id });
};

let eagleplug = async (m, { conn, reply, prefix, isOwner }) => {
    if (!isOwner) return reply(global.mess.owner);

    const body =
        `╭══〘 *🌐 NETWORK & LOCATION TOOLS* 〙═⊷\n` +
        `┃\n` +
        `┃ 📍 *Location Tools:*\n` +
        `┃   • ${prefix}location <ip/domain>\n` +
        `┃   • ${prefix}mylocation  — bot server IP\n` +
        `┃   • ${prefix}geoip <ip>  — alias for location\n` +
        `┃\n` +
        `┃ 🔧 *Network Tools:*\n` +
        `┃   • ${prefix}dns <domain>  — DNS records (A/MX/NS/TXT…)\n` +
        `┃   • ${prefix}portscan <host> [port]  — TCP port check\n` +
        `┃   • ${prefix}netping <host>  — HTTP response time\n` +
        `┃\n` +
        `┃ _All commands are owner-only._\n` +
        `╰══════════════════⊷\n\n` +
        `_Tap a button to run a live demo:_`;

    const buttons = [
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '📍 My Server Location', id: `${prefix}mylocation` }) },
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '🔍 DNS — google.com', id: `${prefix}dns google.com` }) },
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '🔌 Port Scan — 1.1.1.1', id: `${prefix}portscan 1.1.1.1` }) },
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '📡 Ping — google.com', id: `${prefix}netping google.com` }) },
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '🌍 GeoIP — 8.8.8.8', id: `${prefix}location 8.8.8.8` }) },
    ];

    await sendButtons(conn, m.chat, m, body, buttons, '🌐 Network & Location • 𝐙𝐘𝐍𝐄𝐗-𝐌𝐃');
};

eagleplug.command = ['netmenu', 'netloc', 'networkmenu', 'locationmenu'];
eagleplug.tags = ['network'];
eagleplug.help = ['netmenu'];

module.exports = eagleplug;
