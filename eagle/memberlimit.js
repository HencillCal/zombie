let eagleplug = async (m, { conn, reply, text, command, isAdmins, isOwner, isGroup, from, participants, isBotAdmins }) => {
    if (!isGroup) return reply(`❌ Group only.`);
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);

    const chat = global.db?.data?.chats?.[from];
    if (!chat) return;

    if (!text) {
        const limit = chat.memberlimit || 0;
        const current = participants?.length || 0;
        return reply(
            `╭══〘 *👥 MEMBER LIMIT* 〙═⊷\n` +
            `┃❍ *Limit:* ${limit > 0 ? limit : 'None'}\n` +
            `┃❍ *Current Members:* ${current}\n` +
            `┃\n` +
            `┃ *.memberlimit 100* — set cap to 100\n` +
            `┃ *.memberlimit 0* — remove cap\n` +
            `╰══════════════════⊷`
        );
    }

    const n = parseInt(text);
    if (isNaN(n) || n < 0) return reply(`❌ Provide a valid number (0 to remove the cap).`);

    chat.memberlimit = n;
    if (n === 0) return reply(`✅ Member limit *removed*.`);

    const current = participants?.length || 0;
    reply(
        `✅ Member limit set to *${n}*.\n` +
        `> Current: ${current}/${n} members.\n` +
        `> New joins will be removed if the group exceeds ${n}.`
    );
};

eagleplug.command = ['memberlimit', 'grouplimit', 'maxmembers', 'membercap'];
eagleplug.tags = ['group'];
eagleplug.help = ['memberlimit [number]'];
module.exports = eagleplug;
