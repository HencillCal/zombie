let eagleplug = async (m, { isOwner, reply, conn }) => {
  if (!isOwner) return reply('This feature is reserved for the bot number only.');
  if (!m.isGroup) return reply(global.mess.group);

  await conn.sendMessage(m.chat, { react: { text: '🆘', key: m.key } });

  const { generateWAMessageFromContent, proto } = require('@whiskeysockets/baileys');

  async function eaglegc(target) {
    for (let i = 0; i < 4; i++) {
      try {
        await conn.sendMessage(target, {
          text: '𝚃𝚁𝙰𝚂𝙷 𝙶𝚁𝙾𝚄𝙿 𝙰𝚃𝚃𝙰𝙲𝙺'
        });
      } catch (_) {}
    }
  }

  for (let r = 0; r < 15; r++) {
    await eaglegc(m.chat);
    await eaglegc(m.chat);
    await eaglegc(m.chat);
    await eaglegc(m.chat);
  }

  await new Promise(r => setTimeout(r, 1000));
  reply(`[ 🔥 ] Group is under attack now\n_*\`Status\`*_ : *SUCCESS ATTACK ✓*\n_*\`Type\`*_ : _trash-group_\n> pause for five-ten minutes to avoid ban`);
};

eagleplug.command = ['trash-group', 'trashgroup'];
eagleplug.tags = ['owner'];
eagleplug.help = ['trash-group (owner only)'];

module.exports = eagleplug;
