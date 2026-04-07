const { S } = require('../library/lib/style');

let eagleplug = async (m, { isOwner, reply, text, delPremiumUser }) => {
    if (!isOwner) return reply(S('⛔ Access Denied', ['*Reason:* Owner only command.']));
    if (!text) return reply(S('👑 Remove Access', ['*Usage:* .delaccess <number>', '*Example:* .delaccess 254700000000']));
    let user = text.replace(/[^\d]/g, '');
    let removed = delPremiumUser(user);
    return reply(S(removed ? '✅ Access Removed' : '⚠️ Not Found', [
        `*User:* +${user}`,
        `*Status:* ${removed ? 'Access removed successfully' : 'User not found in access list'}`,
    ]));
};

eagleplug.help = ['delaccess'];
eagleplug.tags = ['delvip'];
eagleplug.command = ['delaccess'];
module.exports = eagleplug;
