const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, text, fkontak, generateWAMessageFromContent }) => {
    if (!text) return reply(S('📢 Channel ID', ['*Usage:* .idch <whatsapp channel link>']));
    if (!text.includes('https://whatsapp.com/channel/')) return reply(S('⚠️ Invalid Link', ['*Reason:* Must be a WhatsApp channel link.']));
    try {
        const code = text.split('https://whatsapp.com/channel/')[1];
        const res = await conn.newsletterMetadata('invite', code);
        const teks = `*Channel Info*\n\n• *ID:* ${res.id}\n• *Name:* ${res.name}\n• *Followers:* ${res.subscribers}\n• *Status:* ${res.state}\n• *Verified:* ${res.verification === 'VERIFIED' ? '✅ Yes' : '❌ No'}`;
        const msg = generateWAMessageFromContent(m.chat, {
            viewOnceMessage: {
                message: {
                    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                    interactiveMessage: {
                        body: { text: teks },
                        footer: { text: global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗' },
                        nativeFlowMessage: {
                            buttons: [{
                                name: 'cta_copy',
                                buttonParamsJson: JSON.stringify({ display_text: 'Copy ID', copy_code: res.id }),
                            }],
                        },
                    },
                },
            },
        }, { quoted: fkontak });
        return conn.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id });
    } catch (e) {
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['idch'];
eagleplug.tags = ['tool'];
eagleplug.command = ['idch', 'cekidch'];
module.exports = eagleplug;
