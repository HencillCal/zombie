let eagleplug = async (m, { isOwner, text, conn, reply, isAdmins, prefix, command }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isOwner && !isAdmins) return reply(global.mess.admin);

    let users = m.mentionedJid && m.mentionedJid[0]
        ? m.mentionedJid[0]
        : m.quoted && m.quoted.sender
            ? m.quoted.sender
            : text
                ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
                : null;

    if (!users || users === '@s.whatsapp.net') {
        return reply(`*Example:*\n• Reply to their message + *${prefix + command}*\n• ${prefix + command} @mention\n• ${prefix + command} 254712345678`);
    }

    const action = (command === 'promote' || command === 'promot') ? 'promote' : 'demote';
    const label = action === 'promote' ? '⬆️ Promoted to Admin' : '⬇️ Demoted from Admin';

    try {
        await conn.groupParticipantsUpdate(m.chat, [users], action);
        await conn.sendMessage(m.chat, {
            text: `${label}\n👤 @${users.split('@')[0]}`,
            mentions: [users]
        }, { quoted: m });
    } catch (e) {
        const msg = e?.message || '';
        if (msg.includes('not-authorized') || msg.includes('forbidden') || msg.includes('403')) {
            return reply(global.mess.botAdmin);
        }
        return reply(`❌ Failed: ${msg || 'unknown error'}`);
    }
};

eagleplug.help = ['promote', 'demote'];
eagleplug.tags = ['group'];
eagleplug.command = ['demote', 'dismiss', 'promote', 'promot'];

module.exports = eagleplug;
