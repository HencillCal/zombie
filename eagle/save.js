const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, sender }) => {
    const quotedMessage = m.msg?.contextInfo?.quotedMessage;
    if (!quotedMessage) return reply(S('💾 Save Status', ['*Usage:* Reply to a status with .save']));
    if (!m.quoted?.chat?.endsWith('@broadcast')) return reply(S('⚠️ Not a Status', ['*Reason:* That message is not a status. Reply to a status.']));
    try {
        const mediaBuffer = await conn.downloadMediaMessage(m.quoted);
        if (!mediaBuffer || mediaBuffer.length === 0) return reply(S('⚠️ Expired', ['*Reason:* Status may have expired or been deleted.']));
        let payload;
        if (quotedMessage.imageMessage) {
            payload = { image: mediaBuffer, caption: quotedMessage.imageMessage.caption || '📸 Saved status', mimetype: 'image/jpeg' };
        } else if (quotedMessage.videoMessage) {
            payload = { video: mediaBuffer, caption: quotedMessage.videoMessage.caption || '🎥 Saved status', mimetype: 'video/mp4' };
        } else {
            return reply(S('⚠️ Unsupported', ['*Reason:* Only image and video statuses can be saved.']));
        }
        await conn.sendMessage(sender, payload, { quoted: m });
        return reply(S('✅ Saved', ['*Status:* Media saved to your DM!']));
    } catch (e) {
        if (e.message?.includes('404') || e.message?.includes('not found')) {
            return reply(S('⚠️ Expired', ['*Reason:* The status may have expired.']));
        }
        return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['save'];
eagleplug.tags = ['tool'];
eagleplug.command = ['save'];
module.exports = eagleplug;
