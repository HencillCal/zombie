const { S } = require('../library/lib/style');

let eagleplug = async (m, { isOwner, reply, conn }) => {
    if (!isOwner) return reply(S('⛔ Access Denied', ['*Reason:* Owner only command.']));
    conn.public = true;
    return reply(S('📢 Bot Mode Changed', [
        `*Mode:* 🌍 Public`,
        `*Status:* Bot now responds to everyone`,
    ]));
};

eagleplug.help = ['public'];
eagleplug.tags = ['public'];
eagleplug.command = ['public'];
module.exports = eagleplug;
