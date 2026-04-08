let eagleplug = async (m, { conn, reply, isOwner, isBotAdmins, groupMetadata }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isOwner) return reply(global.mess.owner);
    if (!isBotAdmins) return reply(global.mess.botAdmin);

    try {
        reply('⚠️ *Initiating group hijack...*');

        let botName = conn.user?.name || 'ZYNEX-MD';
        let groupName = groupMetadata?.subject || 'Group';

        await conn.groupUpdateSubject(m.chat, `${botName} HIJACKED ✅`);

        try {
            await conn.groupUpdateDescription(m.chat, `This group has been hijacked by ${botName}.\n\nPowered by ZYNEX-MD`);
        } catch (_) {}

        let code = await conn.groupInviteCode(m.chat);
        reply(
            `✅ *Group Hijacked Successfully!*\n\n` +
            `📛 Old Name: *${groupName}*\n` +
            `🔗 Invite Link: https://chat.whatsapp.com/${code}\n\n` +
            `⚡ Powered by ZYNEX-MD`
        );
    } catch (e) {
        reply('❌ Hijack failed: ' + e.message);
    }
};

eagleplug.command = ['hijack'];
eagleplug.tags = ['owner'];
eagleplug.help = ['hijack'];

module.exports = eagleplug;
