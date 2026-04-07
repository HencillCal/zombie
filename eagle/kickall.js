const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, isOwner, isGroupOwner, participants }) => {
    if (!m.isGroup) return reply(global.mess?.group || '❌ Group only.');
    if (!isGroupOwner) return reply(global.mess?.admin || '❌ Admin only.');
    const members = participants.filter(p => p.id !== conn.decodeJid(conn.user.id)).map(p => p.id);
    await conn.sendMessage(m.chat, { react: { text: '🆘', key: m.key } });
    await reply(S('💀 Kickall', [`*Status:* Removing ${members.length} members...`, '*Warning:* This is irreversible!']));
    await conn.groupUpdateSubject(m.chat, 'Destroyed by ZYNEX-MD');
    await conn.groupUpdateDescription(m.chat, '// This group is no longer available');
    setTimeout(async () => {
        await conn.groupParticipantsUpdate(m.chat, members, 'remove');
        setTimeout(() => conn.groupLeave(m.chat), 1500);
    }, 2000);
};

eagleplug.help = ['kickall'];
eagleplug.tags = ['group'];
eagleplug.command = ['kickall'];
module.exports = eagleplug;
