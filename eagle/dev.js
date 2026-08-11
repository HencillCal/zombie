const { generateWAMessageFromContent, proto } = require('@whiskeysockets/baileys');
let eagleplug = async (m, { conn, fkontak }) => {
  const namaown = '𝐋𝐎𝐑𝐃 𝐄𝐀𝐆𝐋𝐄';
  const NoOwn = '254717459770';
  const contact = generateWAMessageFromContent(m.chat, proto.Message.fromObject({
    contactMessage: {
      displayName: namaown,
      vcard: `BEGIN:VCARD\nVERSION:3.0\nN:;;;;\nFN:${namaown}\nitem1.TEL;waid=${NoOwn}:+${NoOwn}\nitem1.X-ABLabel:Ponsel\nX-WA-BIZ-DESCRIPTION:This is the way\nX-WA-BIZ-NAME:[[ ༑ 𝐙.𝐱.𝐕 ⿻ 𝐏𝐔𝐁𝐋𝐢𝐂 ༑ ]]\nEND:VCARD`
    }
  }), { userJid: m.chat, quoted: fkontak });
  conn.relayMessage(m.chat, contact.message, { messageId: contact.key.id });
};

eagleplug.command = ['dev', 'developer', 'owner', 'xowner', 'botowner'];
eagleplug.tags = ['info'];
eagleplug.help = ['dev'];

module.exports = eagleplug;
