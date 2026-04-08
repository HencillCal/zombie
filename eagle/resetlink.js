/**
 * RESETLINK PLUGIN
 * Command: .resetlink
 */

let eagleplug = async (m, { conn, reply, isAdmins, isOwner, isBotAdmins }) => {
    if (!m.isGroup) return reply('❌ This command can only be used in groups.');
    if (!isAdmins && !isOwner) return reply('❌ This command is only for Admins.');
    if (!isBotAdmins) return reply('❌ I need to be Admin to reset the link.');
    
    try {
        await conn.groupRevokeInvite(m.chat);
        reply('✅ *Group invite link has been reset successfully.*');
    } catch (err) {
        console.error('Resetlink error:', err);
        reply('❌ Failed to reset the invite link.');
    }
};

eagleplug.command = ['resetlink', 'revokelink'];
eagleplug.tags = ['group'];
eagleplug.help = ['resetlink'];

module.exports = eagleplug;
