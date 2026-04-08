let eagleplug = async (m, { conn, command, reply, isOwner, isAdmins }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    try {
        let code = await conn.groupInviteCode(m.chat);
        let link = `https://chat.whatsapp.com/${code}`;

        if (command === 'invite' || command === 'link') {
            reply(`🔗 *Group Invite Link*\n\n${link}\n\n_Share this link to invite people to the group._`);
        }
    } catch (e) {
        reply('❌ Failed to get invite link: ' + e.message);
    }
};

eagleplug.command = ['invite', 'link', 'getlink', 'invitelink', 'linkgc'];
eagleplug.tags = ['group'];
eagleplug.help = ['invite', 'link'];

module.exports = eagleplug;
