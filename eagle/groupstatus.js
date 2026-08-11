const { generateWAMessageContent, generateWAMessageFromContent } = require('@whiskeysockets/baileys');
const crypto = require('crypto');

async function sendGroupStatus(conn, jid, content) {
    const { backgroundColor } = content;
    delete content.backgroundColor;

    const inside = await generateWAMessageContent(content, {
        upload: conn.waUploadToServer,
        backgroundColor,
    });

    const messageSecret = crypto.randomBytes(32);

    const msg = generateWAMessageFromContent(
        jid,
        {
            messageContextInfo: { messageSecret },
            groupStatusMessageV2: {
                message: {
                    ...inside,
                    messageContextInfo: { messageSecret },
                },
            },
        },
        {}
    );

    await conn.relayMessage(jid, msg.message, { messageId: msg.key.id });
    return msg;
}

let eagleplug = async (m, { conn, text, reply, isOwner, prefix, command, quoted, mime }) => {
    if (!isOwner) return reply(global.mess.owner);

    if (!m.isGroup) return reply('❌ This command only works inside a group.');

    const caption = text ? text.trim() : '';

    if (!mime && !caption) {
        return reply(`Reply to media or add text.\nExample:\n${prefix}${command} Hello group`);
    }

    try {
        let payload = {};

        if (/image/.test(mime)) {
            const buffer = await conn.downloadMediaMessage(quoted);
            payload = { image: buffer, caption };

        } else if (/video/.test(mime)) {
            const buffer = await conn.downloadMediaMessage(quoted);
            payload = { video: buffer, caption };

        } else if (/audio/.test(mime)) {
            const buffer = await conn.downloadMediaMessage(quoted);
            payload = { audio: buffer, mimetype: 'audio/mp4' };

        } else if (caption) {
            payload = { text: caption };

        } else {
            return reply(`Reply to media or add text.\nExample:\n${prefix}${command} Hello group`);
        }

        await sendGroupStatus(conn, m.chat, payload);

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

    } catch (err) {
        console.error('Group status error:', err);
        reply('❌ Failed to send group status: ' + err.message);
    }
};

eagleplug.command = ['upswgc', 'swgc', 'swgrup'];
eagleplug.tags = ['group'];
eagleplug.help = ['upswgc <text/reply media>'];

module.exports = eagleplug;
