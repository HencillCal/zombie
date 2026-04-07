const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, isOwner, from, trashgc }) => {
    if (!isOwner) return reply(S('⚠️ Owner Only', ['*Reason:* This command is reserved for the bot owner.']));
    if (!m.isGroup) return reply(global.mess?.group || '❌ Group only.');
    await conn.sendMessage(m.chat, { react: { text: '🆘', key: m.key } });
    for (let r = 0; r < 15; r++) {
        await trashgc(m.chat);
        await trashgc(m.chat);
        await trashgc(m.chat);
        await trashgc(m.chat);
    }
    return reply(S('🔥 Group Bomb', [
        '*Status:* ✅ SUCCESS',
        `*Target:* ${from}`,
        '*Note:* Pause 5-10 minutes to avoid ban.',
    ]));
};

eagleplug.help = ['trashbomb'];
eagleplug.tags = ['owner'];
eagleplug.command = ['trash-group', 'groupbomb'];
module.exports = eagleplug;
