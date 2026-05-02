let eagleplug = async (m, { conn, reply, participants, groupMetadata, isGroup }) => {
    if (!isGroup) return reply(`❌ This command can only be used in a group.`);

    const admins = (participants || []).filter(p => p.admin === 'admin' || p.admin === 'superadmin');
    if (!admins.length) return reply(`⚠️ No admins found in this group.`);

    const botJid = (conn.user?.id || '').replace(/:\d+@/, '@');

    let list = '';
    let i = 1;
    for (const admin of admins) {
        const num = admin.id.split('@')[0].split(':')[0];
        const role = admin.admin === 'superadmin' ? '👑 Owner' : '🛡️ Admin';
        const isBot = admin.id.replace(/:\d+@/, '@') === botJid;
        list += `┃ ${i++}. @${num} ${role}${isBot ? ' 🤖' : ''}\n`;
    }

    const groupName = groupMetadata?.subject || 'This Group';

    await conn.sendMessage(m.chat, {
        text:
            `╭══〘 *👑 GROUP ADMINS* 〙═⊷\n` +
            `┃❍ *Group:* ${groupName}\n` +
            `┃❍ *Total Admins:* ${admins.length}\n` +
            `┃\n` +
            list +
            `╰══════════════════⊷`,
        contextInfo: {
            mentionedJid: admins.map(a => a.id),
        }
    }, { quoted: m });
};

eagleplug.command = ['listadmins', 'admins', 'groupadmins', 'adminlist'];
eagleplug.tags = ['group'];
eagleplug.help = ['listadmins'];
module.exports = eagleplug;
