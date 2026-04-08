let eagleplug = async (m, { conn, reply, isOwner, isAdmins, participants, groupMetadata }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);

    try {
        let admins = participants.filter(p => p.admin);
        let members = participants.filter(p => !p.admin);
        let superAdmins = participants.filter(p => p.admin === 'superadmin');

        let groupName = groupMetadata?.subject || 'Unknown';
        let desc = groupMetadata?.desc || 'No description';
        let createdAt = groupMetadata?.creation
            ? new Date(groupMetadata.creation * 1000).toLocaleDateString()
            : 'Unknown';
        let owner = groupMetadata?.owner || 'Unknown';

        let stats =
            `📊 *Group Statistics*\n` +
            `━━━━━━━━━━━━━━━━━━━━\n` +
            `📛 *Name:* ${groupName}\n` +
            `📝 *Description:* ${desc.slice(0, 80)}${desc.length > 80 ? '...' : ''}\n` +
            `📅 *Created:* ${createdAt}\n` +
            `👑 *Creator:* @${owner.split('@')[0]}\n` +
            `━━━━━━━━━━━━━━━━━━━━\n` +
            `👥 *Total Members:* ${participants.length}\n` +
            `🛡️ *Admins:* ${admins.length}\n` +
            `👤 *Regular Members:* ${members.length}\n` +
            `⭐ *Super Admins:* ${superAdmins.length}\n` +
            `━━━━━━━━━━━━━━━━━━━━\n` +
            `🆔 *Group ID:* ${m.chat}`;

        await conn.sendMessage(m.chat, {
            text: stats,
            mentions: owner && owner !== 'Unknown' ? [owner] : []
        }, { quoted: m });
    } catch (e) {
        reply('❌ Failed to fetch group stats: ' + e.message);
    }
};

eagleplug.command = ['groupstats', 'gstats', 'gcstats'];
eagleplug.tags = ['group'];
eagleplug.help = ['groupstats'];

module.exports = eagleplug;
