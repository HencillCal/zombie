const { S } = require('../library/lib/style');

let eagleplug = async (m, { isOwner, conn, q, reply }) => {
    if (!isOwner) return reply(S('⛔ Access Denied', ['*Reason:* Owner only command.']));
    let target;
    if (m.mentionedJid?.length > 0) {
        target = m.mentionedJid[0];
    } else if (m.quoted?.sender) {
        target = m.quoted.sender;
    } else if (q) {
        target = q.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
    } else {
        return reply(S('🖼️ Get Profile Picture', [
            `*Usage:* .getpp @tag / 254xxx`,
            `*Or:* Reply to a message`,
        ]));
    }
    try {
        const pp = await conn.profilePictureUrl(target, 'image').catch(() => null);
        if (!pp) return reply(S('⚠️ No Picture', [`*User:* ${target.split('@')[0]}`, `*Reason:* Profile picture is hidden or private.`]));
        await conn.sendMessage(m.chat, {
            image: { url: pp },
            caption: S('🖼️ Profile Picture', [`*User:* ${target.split('@')[0]}`, `*Status:* ✅ Fetched successfully`]),
        }, { quoted: m });
    } catch (err) {
        reply(S('⚠️ Error', [`*Reason:* ${err.message}`]));
    }
};

eagleplug.help = ['getdp'];
eagleplug.tags = ['dp'];
eagleplug.command = ['getpp'];
module.exports = eagleplug;
