let eagleplug = async (m, { conn, reply, isOwner }) => {
    if (!isOwner) return reply(global.mess.owner);

    try {
        let chats = await conn.groupFetchAllParticipating();
        let allChats = Object.keys(conn.chats || {});
        let privatChats = allChats.filter(c => !c.endsWith('@g.us'));

        if (!privatChats.length) return reply('📭 No private chats found.');

        let list = `📱 *Private Chat List*\n━━━━━━━━━━━━━━━━━━━━\n\n`;
        let count = 0;
        for (let id of privatChats) {
            if (id.endsWith('@s.whatsapp.net')) {
                count++;
                let num = id.split('@')[0];
                list += `${count}. +${num}\n`;
                if (count >= 50) { list += `\n... and more`; break; }
            }
        }
        list += `\n━━━━━━━━━━━━━━━━━━━━\n📊 Total: *${count}* private chats`;
        reply(list);
    } catch (e) {
        reply('❌ Failed to fetch private chats: ' + e.message);
    }
};

eagleplug.command = ['listpc', 'listprivate'];
eagleplug.tags = ['owner'];
eagleplug.help = ['listpc'];

module.exports = eagleplug;
