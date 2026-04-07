const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, fkontak, generateWAMessageFromContent, proto }) => {
    const name = global.ownername || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘';
    const number = global.ownerNumber || '254717459770';
    try {
        const contact = generateWAMessageFromContent(m.chat, proto.Message.fromObject({
            contactMessage: {
                displayName: name,
                vcard: `BEGIN:VCARD\nVERSION:3.0\nN:;;;;\nFN:${name}\nitem1.TEL;waid=${number}:+${number}\nitem1.X-ABLabel:Ponsel\nX-WA-BIZ-DESCRIPTION:Owner of ${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'}\nX-WA-BIZ-NAME:${name}\nEND:VCARD`,
            },
        }), { userJid: m.chat, quoted: fkontak });
        return conn.relayMessage(m.chat, contact.message, { messageId: contact.key.id });
    } catch (e) {
        return conn.sendMessage(m.chat, {
            text: S('👑 Owner Contact', [
                `*Name:* ${name}`,
                `*Number:* +${number}`,
                `*Telegram:* https://t.me/Eagle1591`,
            ]),
        }, { quoted: m });
    }
};

eagleplug.help = ['owner'];
eagleplug.tags = ['main'];
eagleplug.command = ['dev', 'devoloper', 'owner', 'xowner', 'contact'];
module.exports = eagleplug;
