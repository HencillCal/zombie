let eagleplug = async (m, { conn, reply, isAdmins, isOwner, isBotAdmins }) => {
    if (!m.quoted) return reply('❌ Reply to a message you want to delete.');

    const quotedSender = m.quoted.sender;
    const isBotMsg = m.quoted.fromMe;
    const isMyMsg = quotedSender === m.sender;
    const isAdminDeleting = (isAdmins || isOwner) && isBotAdmins;

    if (!isBotMsg && !isMyMsg && !isAdminDeleting) {
        return reply('❌ You can only delete your own messages, or any message if you are an admin.');
    }

    try {
        await conn.sendMessage(m.chat, {
            delete: {
                remoteJid: m.chat,
                fromMe: isBotMsg,
                id: m.quoted.id,
                participant: quotedSender
            }
        });

        // Delete the command message itself too
        await conn.sendMessage(m.chat, {
            delete: {
                remoteJid: m.chat,
                fromMe: false,
                id: m.key.id,
                participant: m.sender
            }
        });
    } catch (err) {
        console.error('Delete error:', err);
        reply('❌ Failed to delete the message.');
    }
};

eagleplug.command = ['del', 'delete'];
eagleplug.tags = ['main'];
eagleplug.help = ['del (reply to msg)'];

module.exports = eagleplug;
