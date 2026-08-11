const fs = require('fs');
const path = require('path');
const { generateWAMessageFromContent } = require('@whiskeysockets/baileys');

const CONFIG_PATH = path.join(__dirname, '../config.json');
const PER_PAGE = 2;

function loadConfig() {
  try { return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')); } catch { return {}; }
}
function saveExtraOwners(extraOwners) {
  const cfg = loadConfig();
  cfg.extraOwners = extraOwners;
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
}
function getExtraOwners() {
  const cfg = loadConfig();
  return Array.isArray(cfg.extraOwners) ? cfg.extraOwners : [];
}

async function sendButtonPage(conn, chat, quoted, bodyText, buttons, footer = '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃') {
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

function buildMemberButtons(members, page, action, prefix) {
  const start = page * PER_PAGE;
  const slice = members.slice(start, start + PER_PAGE);
  const buttons = slice.map(p => {
    const num = p.id.split('@')[0];
    const role = p.admin === 'superadmin' ? '👑' : p.admin ? '🛡️' : '👤';
    return { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: `${role} +${num}`, id: `${prefix}${action} ${num}` }) };
  });
  const totalPages = Math.ceil(members.length / PER_PAGE);
  if (totalPages > 1) {
    const prevPage = page > 0 ? page - 1 : null;
    const nextPage = page < totalPages - 1 ? page + 1 : null;
    if (prevPage !== null) buttons.push({ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: `⬅️ Back (${prevPage + 1}/${totalPages})`, id: `${prefix}${action} page${prevPage}` }) });
    if (nextPage !== null) buttons.push({ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: `➡️ Next (${nextPage + 1}/${totalPages})`, id: `${prefix}${action} page${nextPage}` }) });
  }
  return { buttons, slice, totalPages, start };
}

let eagleplug = async (m, { conn, command, text, reply, isOwner, prefix }) => {
  if (!isOwner) return reply(global.mess.owner);

  if (!Array.isArray(global.owner)) global.owner = [global.primaryOwner || global.owner];
  const primaryOwner = String(global.primaryOwner || global.owner[0]).replace(/[^0-9]/g, '');

  // Resolve target number from: quoted reply → mention → explicit text
  const resolveNum = () => {
    if (m.quoted && m.quoted.sender) {
      return m.quoted.sender.split('@')[0].split(':')[0].replace(/[^0-9]/g, '');
    }
    if (m.mentionedJid && m.mentionedJid[0]) {
      return m.mentionedJid[0].split('@')[0].replace(/[^0-9]/g, '');
    }
    if (text && !text.startsWith('page')) {
      return text.replace(/[^0-9]/g, '');
    }
    return null;
  };

  if (command === 'ownerlist') {
    if (global.owner.length === 0) return reply('📭 No owners found.');
    const lines = global.owner.map((num, i) => {
      const clean = String(num).replace(/[^0-9]/g, '');
      return `${i + 1}. +${clean} ${clean === primaryOwner ? '👑 *(Primary)*' : '🔑 *(Added)*'}`;
    });
    return reply(
      `👑 *Bot Owner List (${global.owner.length})*\n\n` +
      lines.join('\n') + '\n\n' +
      `_Use ${prefix}addowner <number> to add_\n` +
      `_Use ${prefix}delowner <number> to remove_`
    );
  }

  if (command === 'addowner') {
    const resolvedNum = resolveNum();

    // If a number was resolved directly (reply/mention/text), add immediately
    if (resolvedNum && resolvedNum.length >= 7) {
      const num = resolvedNum;
      const extraOwners = getExtraOwners();
      const allNums = global.owner.map(v => String(v).replace(/[^0-9]/g, ''));
      if (allNums.includes(num)) return reply(`⚠️ *+${num}* is already a bot owner.`);

      global.owner.push(num);
      if (!extraOwners.includes(num)) { extraOwners.push(num); saveExtraOwners(extraOwners); }

      await sendButtonPage(conn, m.chat, m,
        `✅ *Owner Added!*\n\n👤 *Number:* +${num}\n🔑 *Access:* Full bot access\n💾 *Saved:* Persists after restart\n\n_They can now use all bot commands._`,
        [
          { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '📋 Owner List', id: `${prefix}ownerlist` }) },
          { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '➕ Add Another', id: `${prefix}addowner` }) },
        ]
      );
      return await conn.sendMessage(`${num}@s.whatsapp.net`, {
        text:
          `🎉 *You have been added as a ZYNEX-MD Bot Owner!*\n\n` +
          `👑 You now have full access to all bot commands.\n` +
          `📱 Send *${prefix}menu* to see all commands.\n\n` +
          `_— ${global.ownername}_`
      }).catch(() => {});
    }

    // No direct target — show picker (pagination or group member list)
    if (!text || text.startsWith('page')) {
      if (m.isGroup) {
        let meta;
        try { meta = await conn.groupMetadata(m.chat); } catch { return reply('❌ Could not fetch group members.'); }

        const allNums = global.owner.map(v => String(v).replace(/[^0-9]/g, ''));
        const members = meta.participants.filter(p => {
          const num = p.id.split('@')[0];
          return num !== primaryOwner && !allNums.includes(num);
        });
        if (!members.length) return reply('⚠️ All group members are already owners.');

        const page = text?.startsWith('page') ? parseInt(text.replace('page', '')) || 0 : 0;
        const { buttons, totalPages } = buildMemberButtons(members, page, 'addowner', prefix);
        const bodyText =
          `👑 *Add Owner — Page ${page + 1}/${totalPages}*\n\n` +
          `📌 *Group:* ${meta.subject}\n` +
          `👥 *${members.length} eligible members*\n\n` +
          `_Tap a name to add them as bot owner:_`;
        return await sendButtonPage(conn, m.chat, m, bodyText, buttons);
      }
      return reply(
        `*👑 Owner Manager*\n\n` +
        `• *${prefix}addowner* <number> — Add a bot owner\n` +
        `• *${prefix}delowner* <number> — Remove a bot owner\n` +
        `• *${prefix}ownerlist* — List all current owners\n\n` +
        `💡 *Tip:* Use *${prefix}addowner* in a group for an interactive member picker!`
      );
    }

  }

  if (command === 'delowner') {
    const resolvedNum = resolveNum();

    // If a number was resolved directly (reply/mention/text), remove immediately
    if (resolvedNum && resolvedNum.length >= 7) {
      const num = resolvedNum;
      if (num === primaryOwner) return reply('❌ *Cannot remove the primary owner.*');
      const extraOwners = getExtraOwners();
      const idx = global.owner.findIndex(v => String(v).replace(/[^0-9]/g, '') === num);
      if (idx === -1) return reply(`❌ *+${num}* is not in the owner list.`);
      global.owner.splice(idx, 1);
      saveExtraOwners(extraOwners.filter(v => String(v).replace(/[^0-9]/g, '') !== num));
      return await sendButtonPage(conn, m.chat, m,
        `✅ *Owner Removed!*\n\n👤 *Number:* +${num}\n🔒 *Access:* Revoked\n💾 *Saved:* Persists after restart`,
        [
          { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '📋 Owner List', id: `${prefix}ownerlist` }) },
          { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '🗑️ Remove Another', id: `${prefix}delowner` }) },
        ]
      );
    }

    // No direct target — show picker
    if (!text || text.startsWith('page')) {
      const allNums = global.owner.map(v => String(v).replace(/[^0-9]/g, ''));
      const removable = allNums.filter(n => n !== primaryOwner);
      if (!removable.length) return reply('No added owners to remove.');

      const fakeMembers = removable.map(n => ({ id: `${n}@s.whatsapp.net`, admin: null }));
      const page = text?.startsWith('page') ? parseInt(text.replace('page', '')) || 0 : 0;
      const { buttons, totalPages } = buildMemberButtons(fakeMembers, page, 'delowner', prefix);
      return await sendButtonPage(conn, m.chat, m,
        `🗑️ *Remove Owner — Page ${page + 1}/${totalPages}*\n\n_Tap a number to revoke their bot access:_`,
        buttons
      );
    }
  }
};

eagleplug.command = ['addowner', 'delowner', 'ownerlist'];
eagleplug.tags = ['owner'];
eagleplug.help = ['addowner <number | in-group: member picker>', 'delowner <number | no-arg: owner picker>', 'ownerlist'];

module.exports = eagleplug;
