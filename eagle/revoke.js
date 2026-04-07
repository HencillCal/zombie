const { S } = require('../library/lib/style');

let eagleplug = async (m, { isOwner, conn, reply, isAdmins }) => {
    if (!m.isGroup) return reply(S('⚠️ Group Only', ['*Reason:* This command only works in groups.']));
    if (!isAdmins && !isOwner) return reply(S('⛔ Admins Only', ['*Reason:* You must be an admin to use this.']));
    await conn.groupRevokeInvite(m.chat)
        .then(() => reply(S('🔄 Link Revoked', [
            `*Status:* ✅ Group invite link has been reset`,
            `*Action:* Old link is now invalid`,
        ])))
        .catch(() => reply(S('⚠️ Revoke Failed', ['*Reason:* Could not reset the invite link.'])));
};

eagleplug.help = ['restrict'];
eagleplug.tags = ['reset'];
eagleplug.command = ['revoke'];
module.exports = eagleplug;
