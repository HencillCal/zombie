let eagleplug = async (m, { reply, text, conn, prefix, command }) => {
  if (!text) return reply(`Example : ${prefix + command} hi dev the play command is not working`);

  const pushname = m.pushName || m.sender.split('@')[0];
  const groupId = '120363400441291112@g.us';
  const header = `*| REQUEST/SUGGESTION |*`;
  const body = `\n\n*User* : @${m.sender.split('@')[0]}\n*Request/Bug* : ${text}`;
  const ack = `\n\n*Hi ${pushname}, your request has been forwarded to the support group.*\n*Please wait...*`;

  conn.sendMessage(groupId, { text: header + body, mentions: [m.sender] }, { quoted: m });
  conn.sendMessage(m.chat, { text: header + ack + body, mentions: [m.sender] }, { quoted: m });
};

eagleplug.command = ['suggest', 'request', 'bugreport'];
eagleplug.tags = ['utility'];
eagleplug.help = ['suggest <your message>'];

module.exports = eagleplug;
