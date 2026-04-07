const { S } = require('../library/lib/style');

let eagleplug = async (m, { isOwner, reply, conn }) => {
    if (!isOwner) return reply(S('⛔ Access Denied', ['*Reason:* Owner only command.']));
    conn.public = false;
    return reply(S('🔒 Bot Mode Changed', [
        `*Mode:* 🔒 Private`,
        `*Status:* Bot now responds to owner only`,
    ]));
};

eagleplug.help = ['self'];
eagleplug.tags = ['private'];
eagleplug.command = ['private'];
module.exports = eagleplug;
