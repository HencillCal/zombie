const fs = require('fs');
const path = require('path');
const { downloadContentFromMessage } = require('toxic-baileys');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, isOwner, reply }) => {
    if (!isOwner) return reply(S('⛔ Access Denied', ['*Reason:* Owner only command.']));
    try {
        const quotedMessage = m.message?.extendedTextMessage?.contextInfo?.quotedMessage ||
                              m.message?.imageMessage ||
                              m.message?.videoMessage;
        if (!m.quoted) return reply(S('⚠️ No Reply', ['*Reason:* Please reply to a view-once message!']));
        const isViewOnceImage = quotedMessage?.imageMessage?.viewOnce === true || quotedMessage?.viewOnceMessage?.message?.imageMessage;
        const isViewOnceVideo = quotedMessage?.videoMessage?.viewOnce === true || quotedMessage?.viewOnceMessage?.message?.videoMessage;
        let mediaMessage;
        if (isViewOnceImage) mediaMessage = quotedMessage.imageMessage || quotedMessage.viewOnceMessage?.message?.imageMessage;
        else if (isViewOnceVideo) mediaMessage = quotedMessage.videoMessage || quotedMessage.viewOnceMessage?.message?.videoMessage;
        if (!mediaMessage) return reply(S('⚠️ Not View-Once', ['*Reason:* Could not detect a view-once message!']));
        if (isViewOnceImage) {
            const stream = await downloadContentFromMessage(mediaMessage, 'image');
            let buffer = Buffer.from([]);
            for await (const chunk of stream) buffer = Buffer.concat([buffer, chunk]);
            await conn.sendMessage(m.chat, {
                image: buffer,
                caption: S('👁️ View Once Retrieved', [
                    `*Type:* Image`,
                    ...(mediaMessage.caption ? [`*Caption:* ${mediaMessage.caption}`] : []),
                ]),
            }, { quoted: m });
            return;
        }
        if (isViewOnceVideo) {
            const tempDir = path.join(__dirname, '../temp');
            if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);
            const tempFile = path.join(tempDir, `vv_${Date.now()}.mp4`);
            const stream = await downloadContentFromMessage(mediaMessage, 'video');
            const writeStream = fs.createWriteStream(tempFile);
            for await (const chunk of stream) writeStream.write(chunk);
            writeStream.end();
            await new Promise(resolve => writeStream.on('finish', resolve));
            await conn.sendMessage(m.chat, {
                video: fs.readFileSync(tempFile),
                caption: S('👁️ View Once Retrieved', [
                    `*Type:* Video`,
                    ...(mediaMessage.caption ? [`*Caption:* ${mediaMessage.caption}`] : []),
                ]),
            }, { quoted: m });
            fs.unlinkSync(tempFile);
        }
    } catch (e) {
        reply(S('⚠️ Error', [`*Reason:* ${e?.message || e.toString()}`]));
    }
};

eagleplug.help = ['viewonce'];
eagleplug.tags = ['tools'];
eagleplug.command = ['vv'];
module.exports = eagleplug;
