let eagleplug = async (m, { isOwner, isAdmins, reply, text, conn, command, chatFrom }) => {
  if (!m.isGroup) return reply(global.mess.OnlyGrup);
  if (!isOwner && !isAdmins) return reply(global.mess.admin);

  let users = m.mentionedJid[0]
    ? m.mentionedJid[0]
    : m.quoted
      ? m.quoted.sender
      : (text || '').replace(/[^0-9]/g, '') + '@s.whatsapp.net';

  if (!users || users === '@s.whatsapp.net') return reply(`Tag or reply to a user to ${command} them.`);

  const db = global.db;
  if (!db.data.chats[chatFrom]) db.data.chats[chatFrom] = {};
  if (!db.data.chats[chatFrom].warn) db.data.chats[chatFrom].warn = {};

  if (command === 'warn' || command === 'warning') {
    db.data.chats[chatFrom].warn[users] = (db.data.chats[chatFrom].warn[users] || 0) + 1;
    const total = db.data.chats[chatFrom].warn[users];

    await conn.sendMessage(m.chat, { text: `⚠️ *Warning* given to @${users.split('@')[0]}\nTotal Warnings: ${total}/3`, mentions: [users] }, { quoted: m });

    if (total >= 3) {
      await conn.sendMessage(m.chat, {
        text: `🚫 @${users.split('@')[0]} has reached ${total}/3 warnings and has been kicked.`,
        mentions: [users]
      });
      await conn.groupParticipantsUpdate(m.chat, [users], 'remove');
      delete db.data.chats[chatFrom].warn[users];
    }

  } else if (command === 'unwarn' || command === 'unwarning') {
    if (!db.data.chats[chatFrom].warn[users] || db.data.chats[chatFrom].warn[users] === 0) {
      return reply(`User has no warnings.`);
    }
    db.data.chats[chatFrom].warn[users] -= 1;
    const sisa = db.data.chats[chatFrom].warn[users];
    await conn.sendMessage(m.chat, { text: `✅ Warning removed from @${users.split('@')[0]}\nRemaining: ${sisa}/3`, mentions: [users] }, { quoted: m });
    if (sisa === 0) delete db.data.chats[chatFrom].warn[users];
  }
};

eagleplug.command = ['warn', 'warning', 'unwarn', 'unwarning'];
eagleplug.tags = ['group'];
eagleplug.help = ['warn @user', 'unwarn @user'];

module.exports = eagleplug;
