const { generateWAMessageFromContent } = require('@ostyado/baileys');

const PER_PAGE = 2;

async function sendButtons(conn, chat, quoted, bodyText, buttons, footer = '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃') {
  const msg = generateWAMessageFromContent(chat, {
    viewOnceMessage: {
      message: {
        messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
        interactiveMessage: {
          body: { text: bodyText },
          footer: { text: footer },
          nativeFlowMessage: { buttons },
        },
      },
    },
  }, { quoted });
  await conn.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id });
}

async function memberPage(conn, chat, quoted, action, prefix, filterAdmins, page, label) {
  const meta = await conn.groupMetadata(chat);
  const members = meta.participants.filter(p => filterAdmins ? p.admin : !p.admin);
  if (!members.length) return null;

  const totalPages = Math.ceil(members.length / PER_PAGE);
  const start = page * PER_PAGE;
  const slice = members.slice(start, start + PER_PAGE);

  const buttons = slice.map(p => {
    const num = p.id.split('@')[0];
    const role = p.admin === 'superadmin' ? '👑' : p.admin ? '🛡️' : '👤';
    return { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: `${role} +${num}`, id: `${prefix}${action} ${num}` }) };
  });

  if (page > 0) buttons.push({ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: `⬅️ Back (${page}/${totalPages})`, id: `${prefix}${label}pick page${page - 1}` }) });
  if (page < totalPages - 1) buttons.push({ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: `➡️ Next (${page + 2}/${totalPages})`, id: `${prefix}${label}pick page${page + 1}` }) });

  await sendButtons(conn, chat, quoted,
    `👥 *Select Member — Page ${page + 1}/${totalPages}*\n\n📌 *Group:* ${meta.subject}\n_Tap a name to ${action}:_`,
    buttons, '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 • Group Manager'
  );
  return true;
}

let eagleplug = async (m, { conn, command, text, reply, isOwner, isAdmins, isBotAdmins, prefix }) => {
  if (!m.isGroup) return reply('❌ This command only works in groups.');
  if (!isOwner && !isAdmins) return reply(global.mess.admin);

  if (command === 'groupmenu') {
    let meta;
    try { meta = await conn.groupMetadata(m.chat); } catch { return reply('❌ Could not fetch group info.'); }
    const isLocked = meta.announce;

    return await sendButtons(conn, m.chat, m,
      `⚙️ *Group Control Panel*\n\n📌 *Group:* ${meta.subject}\n👥 *Members:* ${meta.participants.length}\n🔒 *Status:* ${isLocked ? 'Closed (Admins Only)' : 'Open (All Members)'}\n\n_Tap a button or use ${prefix}groupactions for all options._`,
      [
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: isLocked ? '🔓 Open Group' : '🔒 Close Group', id: isLocked ? `${prefix}open` : `${prefix}close` }) },
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '📋 All Actions', id: `${prefix}groupactions` }) },
      ],
      '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 • Group Manager'
    );
  }

  if (command === 'groupactions') {
    return await sendButtons(conn, m.chat, m,
      `⚙️ *Group Actions*\n\n_Select an action to perform:_`,
      [
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '⚙️ Settings', id: `${prefix}groupsettings` }) },
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '👥 Member Actions', id: `${prefix}groupmembers` }) },
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: 'ℹ️ Group Info', id: `${prefix}groupinfo` }) },
      ],
      '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 • Group Manager'
    );
  }

  if (command === 'groupsettings') {
    return await sendButtons(conn, m.chat, m,
      `⚙️ *Group Settings*\n\n_Select a setting to change:_`,
      [
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '🔒 Close Group', id: `${prefix}close` }) },
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '🔓 Open Group', id: `${prefix}open` }) },
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '🔐 Lock Info (Admins)', id: `${prefix}editinfo admin` }) },
      ],
      '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 • Group Manager'
    );
  }

  if (command === 'groupmembers') {
    return await sendButtons(conn, m.chat, m,
      `👥 *Member Actions*\n\n_What would you like to do?_`,
      [
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '🦵 Kick Member', id: `${prefix}kickpick` }) },
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '⬆️ Promote Member', id: `${prefix}promotepick` }) },
        { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '⬇️ Demote Admin', id: `${prefix}demotepick` }) },
      ],
      '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 • Group Manager'
    );
  }

  if (command === 'kickpick') {
    if (!isBotAdmins) return reply(global.mess.botAdmin);
    const page = text?.startsWith('page') ? parseInt(text.replace('page', '')) || 0 : 0;
    try {
      const done = await memberPage(conn, m.chat, m, 'kick', prefix, false, page, 'kick');
      if (!done) return reply('No regular members to kick.');
    } catch (e) { return reply('❌ ' + e.message); }
  }

  if (command === 'promotepick') {
    if (!isBotAdmins) return reply(global.mess.botAdmin);
    const page = text?.startsWith('page') ? parseInt(text.replace('page', '')) || 0 : 0;
    try {
      const done = await memberPage(conn, m.chat, m, 'promote', prefix, false, page, 'promote');
      if (!done) return reply('No regular members to promote.');
    } catch (e) { return reply('❌ ' + e.message); }
  }

  if (command === 'demotepick') {
    if (!isBotAdmins) return reply(global.mess.botAdmin);
    const page = text?.startsWith('page') ? parseInt(text.replace('page', '')) || 0 : 0;
    try {
      const done = await memberPage(conn, m.chat, m, 'demote', prefix, true, page, 'demote');
      if (!done) return reply('No admins to demote.');
    } catch (e) { return reply('❌ ' + e.message); }
  }
};

eagleplug.command = ['groupmenu', 'groupactions', 'groupsettings', 'groupmembers', 'kickpick', 'promotepick', 'demotepick'];
eagleplug.tags = ['group'];
eagleplug.help = ['groupmenu', 'groupactions', 'kickpick', 'promotepick', 'demotepick'];

module.exports = eagleplug;
