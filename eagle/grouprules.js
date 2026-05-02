let eagleplug = async (m, { conn, reply, text, command, isAdmins, isOwner, isGroup, from, participants, prefix }) => {
    if (!isGroup) return reply(`❌ Group only.`);

    const chat = global.db?.data?.chats?.[from];
    if (!chat) return;

    if (!chat.grouprules) chat.grouprules = [];

    if (command === 'setrules') {
        if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);
        if (!text) return reply(`❌ Provide the rules text.\nExample: *.setrules No spam, No NSFW, Respect all members*`);
        const rulesList = text.split('\n').filter(r => r.trim());
        if (rulesList.length === 0) return reply(`❌ Enter at least one rule.`);
        chat.grouprules = rulesList;
        return reply(`✅ *Group rules updated!* (${rulesList.length} rules saved)\nType *.rules* to see them.`);
    }

    if (command === 'addrule') {
        if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);
        if (!text) return reply(`❌ Provide the rule to add.`);
        chat.grouprules.push(text.trim());
        return reply(`✅ Rule #${chat.grouprules.length} added.`);
    }

    if (command === 'delrule') {
        if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);
        const idx = parseInt(text) - 1;
        if (isNaN(idx) || idx < 0 || idx >= chat.grouprules.length) return reply(`❌ Invalid rule number. Type *.rules* to see list.`);
        const removed = chat.grouprules.splice(idx, 1)[0];
        return reply(`✅ Rule #${idx + 1} removed:\n> _${removed}_`);
    }

    if (command === 'clearrules') {
        if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);
        chat.grouprules = [];
        return reply(`✅ All group rules cleared.`);
    }

    if (!chat.grouprules.length) {
        return reply(`ℹ️ No rules set for this group.\nAdmins: use *.setrules <text>* to set rules.`);
    }

    const rulesText = chat.grouprules.map((r, i) => `┃ *${i + 1}.* ${r}`).join('\n');
    await conn.sendMessage(from, {
        text:
            `╭══〘 *📋 GROUP RULES* 〙═⊷\n` +
            `┃❍ *Group:* ${m.isGroup ? (await conn.groupMetadata(from).catch(() => ({subject: 'This Group'}))).subject : 'This Group'}\n` +
            `┃\n` +
            rulesText + `\n` +
            `┃\n` +
            `╰══════════════════⊷\n` +
            `> Follow the rules or face consequences.`,
        contextInfo: { mentionedJid: participants?.map(p => p.id) || [] }
    }, { quoted: m });
};

eagleplug.command = ['rules', 'grouprules', 'setrules', 'addrule', 'delrule', 'clearrules'];
eagleplug.tags = ['group'];
eagleplug.help = ['rules', 'setrules <text>', 'addrule <text>', 'delrule <num>'];
module.exports = eagleplug;
