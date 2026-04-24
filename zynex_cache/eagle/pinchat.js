let eagleplug = async (m, { conn, reply, isOwner, isAdmins, prefix, command }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    if (!m.quoted) return reply(`📌 *Pin Chat*\n\nReply to a message with ${prefix + command} to pin it in the group.`);

    try {
        await conn.sendMessage(m.chat, {
            pin: {
                type: 1,
                time: 604800
            },
            key: m.quoted.key
        });
        reply('📌 *Message pinned successfully!*');
    } catch (e) {
        reply('❌ Failed to pin message. Make sure I am an admin.\n\nError: ' + e.message);
    }
};

eagleplug.command = ['pinchat', 'pinmsg'];
eagleplug.tags = ['group'];
eagleplug.help = ['pinchat (reply to a message)'];

module.exports = eagleplug;
