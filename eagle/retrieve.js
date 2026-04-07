const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, downloadContentFromMessage }) => {
    if (!m.quoted) return reply(S('👁️ Retrieve Media', ['*Reason:* Reply to a view-once media message!']));
    let msg = m.quoted.message;
    let type = Object.keys(msg)[0];
    if (!msg[type].viewOnce) return reply(S('⚠️ Not View-Once', ['*Reason:* This is not a view-once message!']));
    let media = await downloadContentFromMessage(msg[type], type === 'imageMessage' ? 'image' : type === 'videoMessage' ? 'video' : 'audio');
    let buffer = Buffer.from([]);
    for await (const chunk of media) buffer = Buffer.concat([buffer, chunk]);
    if (/video/.test(type)) {
        return conn.sendMessage(m.chat, { video: buffer, caption: msg[type].caption || '' }, { quoted: m });
    } else if (/image/.test(type)) {
        return conn.sendMessage(m.chat, { image: buffer, caption: msg[type].caption || '' }, { quoted: m });
    } else if (/audio/.test(type)) {
        return conn.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mpeg', ptt: true }, { quoted: m });
    }
};

eagleplug.help = ['vv'];
eagleplug.tags = ['openmedia'];
eagleplug.command = ['retrieve'];
module.exports = eagleplug;
