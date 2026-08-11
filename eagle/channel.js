const { generateWAMessageFromContent, proto } = require('@whiskeysockets/baileys');

let eagleplug = async (m, { isOwner, reply, text, conn, from, command, prefix, fkontak }) => {
  if (!isOwner) return reply(global.mess.owner);

  if (command === 'idch' || command === 'cekidch') {
    if (!text) return reply('Channel link?');
    if (!text.includes('https://whatsapp.com/channel/')) return reply('Link must be a valid WhatsApp channel link.');
    let code = text.split('https://whatsapp.com/channel/')[1];
    let res = await conn.newsletterMetadata('invite', code);
    let teks = `*ID:* ${res.id}\n*Name:* ${res.name}\n*Followers:* ${res.subscribers}\n*Status:* ${res.state}\n*Verified:* ${res.verification === 'VERIFIED' ? 'Yes ✅' : 'No'}`;
    let msg = generateWAMessageFromContent(m.chat, {
      viewOnceMessage: { message: {
        messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
        interactiveMessage: {
          body: { text: teks },
          footer: { text: '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃' },
          nativeFlowMessage: { buttons: [{ name: 'cta_copy', buttonParamsJson: `{"display_text":"Copy ID","copy_code":"${res.id}"}` }] }
        }
      }}
    }, { quoted: fkontak });
    await conn.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id });

  } else if (command === 'followchannel' || command === 'followch' || command === 'f') {
    if (!text) return reply(`Usage: ${prefix + command} <channel link>`);
    if (!text.includes('whatsapp.com/channel/')) return reply('❌ Invalid channel link!');
    try {
      let inviteCode = text.split('channel/')[1]?.trim();
      if (!inviteCode) return reply('❌ Could not extract channel code.');
      let metadata = await conn.newsletterMetadata('invite', inviteCode);
      let jid = metadata.id;
      await conn.newsletterFollow(jid);
      // Track followed channel so listch / unfollowch all can see it
      if (!global.trackedNewsletters) global.trackedNewsletters = {};
      global.trackedNewsletters[jid] = { id: jid, name: metadata.name, subscribers: metadata.subscribers };
      let msg = generateWAMessageFromContent(m.chat, {
        viewOnceMessage: { message: {
          messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
          interactiveMessage: {
            body: { text: `✅ *Followed channel!*\n\n📢 *Name:* ${metadata.name}\n👥 *Followers:* ${metadata.subscribers}\n🆔 *ID:* ${jid}` },
            footer: { text: '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃' },
            nativeFlowMessage: { buttons: [
              { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Open Channel', url: text.trim() }) },
              { name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: '📋 Copy ID', copy_code: jid }) }
            ]}
          }
        }}
      }, { quoted: fkontak });
      await conn.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id });
    } catch (e) { reply(`❌ Failed: ${e.message}`); }

  } else if (command === 'unfollowchannel' || command === 'unfollowch') {
    if (!text) return reply(`Usage: ${prefix + command} <link | JID | all>`);
    try {
      if (text.trim().toLowerCase() === 'all') {
        let allCh = { ...(global.trackedNewsletters || {}), ...(global.store?.newsletters || {}) };
        let jids = Object.keys(allCh);
        if (jids.length === 0) return reply('No tracked channels found.');
        reply(`⏳ Unfollowing ${jids.length} channels...`);
        let success = 0, fail = 0;
        for (const jid of jids) {
          try { await conn.newsletterUnfollow(jid); success++; await new Promise(r => setTimeout(r, 1500)); } catch { fail++; }
        }
        global.trackedNewsletters = {};
        if (global.store?.newsletters) for (const k of Object.keys(global.store.newsletters)) delete global.store.newsletters[k];
        return reply(`✅ *Done!* Unfollowed: ${success} | Failed: ${fail}`);
      }
      let jid;
      if (text.includes('whatsapp.com/channel/')) {
        let inviteCode = text.split('channel/')[1]?.trim();
        let metadata = await conn.newsletterMetadata('invite', inviteCode);
        jid = metadata.id;
      } else if (text.includes('@newsletter')) {
        jid = text.trim();
      } else return reply('❌ Provide a valid channel link, newsletter JID, or type *all*.');
      await conn.newsletterUnfollow(jid);
      if (global.trackedNewsletters?.[jid]) delete global.trackedNewsletters[jid];
      if (global.store?.newsletters?.[jid]) delete global.store.newsletters[jid];
      reply(`✅ Unfollowed channel: ${jid}`);
    } catch (e) { reply(`❌ Failed: ${e.message}`); }

  } else if (command === 'channelinfo') {
    if (!text) return reply(`Usage: ${prefix + command} <channel link>`);
    if (!text.includes('whatsapp.com/channel/')) return reply('❌ Provide a valid WhatsApp channel link.');
    try {
      let inviteCode = text.split('channel/')[1]?.trim();
      let res = await conn.newsletterMetadata('invite', inviteCode);
      let infoText = `📢 *Channel Info*\n\n📛 *Name:* ${res.name}\n👥 *Followers:* ${res.subscribers}\n🆔 *ID:* ${res.id}\n✅ *Verified:* ${res.verification === 'VERIFIED' ? 'Yes' : 'No'}\n📝 *Description:* ${res.description || 'None'}`;
      let msg = generateWAMessageFromContent(m.chat, {
        viewOnceMessage: { message: {
          messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
          interactiveMessage: {
            body: { text: infoText },
            footer: { text: '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃' },
            nativeFlowMessage: { buttons: [
              { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Open Channel', url: text.trim() }) },
              { name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: '📋 Copy ID', copy_code: res.id }) }
            ]}
          }
        }}
      }, { quoted: fkontak });
      await conn.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id });
    } catch (e) { reply(`❌ Failed: ${e.message}`); }

  } else if (['listch', 'getch', 'getchannels', 'mychannels'].includes(command)) {
    try {
      let allCh = { ...(global.trackedNewsletters || {}), ...(global.store?.newsletters || {}) };
      let entries = Object.values(allCh);
      if (entries.length === 0) return reply('📢 No channels tracked yet.\n\nChannels appear here as the bot receives messages from them.');
      let list = entries.map((ch, i) => `${i + 1}. *${ch.name || 'Unknown'}*\n   🆔 \`${ch.id}\``).join('\n\n');
      reply(`📢 *Followed Channels (${entries.length}):*\n\n${list}\n\n━━━━━━━━━━━━━━━━━━━━━\n🗑️ *${prefix}unfollowch all* — Unfollow all`);
    } catch (e) { reply(`❌ Failed: ${e.message}`); }
  }
};

eagleplug.command = ['idch', 'cekidch', 'followchannel', 'followch', 'unfollowchannel', 'unfollowch', 'channelinfo', 'listch', 'getch', 'getchannels', 'mychannels'];
eagleplug.tags = ['owner'];
eagleplug.help = ['idch <link>', 'followchannel <link>', 'unfollowchannel <link|all>', 'channelinfo <link>', 'listch'];

module.exports = eagleplug;
