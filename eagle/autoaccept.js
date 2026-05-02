let eagleplug = async (m, { conn, reply, text, command, isAdmins, isOwner, isGroup, from }) => {
    if (!isGroup) return reply(`❌ Group only.`);
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);

    const chat = global.db?.data?.chats?.[from];
    if (!chat) return;

    if (!text) {
        const on = chat.autoaccept || false;
        return reply(
            `╭══〘 *✅ AUTO-ACCEPT* 〙═⊷\n` +
            `┃❍ *Status:* ${on ? '🟢 ON' : '🔴 OFF'}\n` +
            `┃\n` +
            `┃ *.autoaccept on* — auto-approve all join requests\n` +
            `┃ *.autoaccept off* — disable\n` +
            `╰══════════════════⊷`
        );
    }
    if (text === 'on') {
        chat.autoaccept = true;
        return reply(`✅ *Auto-Accept* enabled — all join requests will be approved automatically.`);
    }
    if (text === 'off') {
        chat.autoaccept = false;
        return reply(`❌ *Auto-Accept* disabled.`);
    }
    const cur = chat.autoaccept || false;
    chat.autoaccept = !cur;
    reply(`${!cur ? '✅' : '❌'} *Auto-Accept* ${!cur ? 'enabled' : 'disabled'}.`);
};

eagleplug.command = ['autoaccept', 'autoapprove', 'acceptall'];
eagleplug.tags = ['group'];
eagleplug.help = ['autoaccept on/off'];
module.exports = eagleplug;
