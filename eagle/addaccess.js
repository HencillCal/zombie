const { S } = require('../library/lib/style');

let eagleplug = async (m, { isOwner, reply, text, addPremiumUser }) => {
    if (!isOwner) return reply(S('⛔ Access Denied', ['*Reason:* Owner only command.']));
    if (!text) return reply(S('👑 Add Access', ['*Usage:* .addaccess <number>', '*Example:* .addaccess 254700000000']));
    let user = text.replace(/[^\d]/g, '');
    addPremiumUser(user, 30);
    return reply(S('✅ Access Granted', [
        `*User:* +${user}`,
        `*Duration:* 30 days`,
        `*Status:* Access added successfully`,
    ]));
};

eagleplug.help = ['addaccess'];
eagleplug.tags = ['addvip'];
eagleplug.command = ['addaccess'];
module.exports = eagleplug;
