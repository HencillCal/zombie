let eagleplug = async (m, { conn, reply, text, command, isAdmins, isOwner, isGroup, from, participants, prefix }) => {
    if (!isGroup) return reply(`❌ Group only.`);
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);

    const chat = global.db?.data?.chats?.[from];
    if (!chat) return;
    if (!chat.nokick) chat.nokick = [];

    let target = m.mentionedJid?.[0] || m.quoted?.sender || null;
    if (!target && text) target = text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';

    if (command === 'nokick') {
        if (!target || target === '@s.whatsapp.net') {
            const list = chat.nokick;
            if (!list.length) return reply(`ℹ️ No protected members. Use *.nokick @user* to protect someone.`);
            const items = list.map((jid, i) => `┃ ${i + 1}. @${jid.split('@')[0]}`).join('\n');
            return await conn.sendMessage(from, {
                text:
                    `╭══〘 *🛡️ NO-KICK LIST* 〙═⊷\n` +
                    `┃❍ *Protected:* ${list.length} member(s)\n` +
                    `┃\n` + items + `\n` +
                    `╰══════════════════⊷`,
                contextInfo: { mentionedJid: list }
            }, { quoted: m });
        }
        if (chat.nokick.includes(target)) return reply(`⚠️ @${target.split('@')[0]} is already protected.`, false, { contextInfo: { mentionedJid: [target] } });
        chat.nokick.push(target);
        return await conn.sendMessage(from, {
            text: `🛡️ @${target.split('@')[0]} is now *protected* — cannot be kicked by the bot.`,
            contextInfo: { mentionedJid: [target] }
        }, { quoted: m });
    }

    if (command === 'removenokick' || command === 'unprotect') {
        if (!target || target === '@s.whatsapp.net') return reply(`❌ Tag or reply to a user.`);
        const idx = chat.nokick.indexOf(target);
        if (idx === -1) return reply(`⚠️ @${target.split('@')[0]} is not on the protected list.`, false, { contextInfo: { mentionedJid: [target] } });
        chat.nokick.splice(idx, 1);
        return await conn.sendMessage(from, {
            text: `✅ @${target.split('@')[0]} removed from protection list.`,
            contextInfo: { mentionedJid: [target] }
        }, { quoted: m });
    }

    if (command === 'clearnokick') {
        chat.nokick = [];
        return reply(`✅ All kick protection cleared.`);
    }
};

eagleplug.command = ['nokick', 'protect', 'removenokick', 'unprotect', 'clearnokick', 'nokicklist'];
eagleplug.tags = ['group'];
eagleplug.help = ['nokick @user', 'removenokick @user', 'nokick (list)'];
module.exports = eagleplug;
