let eagleplug = async (m, { reply, command, text, args, q, prefix, isOwner, isAdmins, chatFrom }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    if (!global.db.data.chats[chatFrom]) global.db.data.chats[chatFrom] = {};
    const chat = global.db.data.chats[chatFrom];
    if (!chat.autoreplies) chat.autoreplies = {};

    if (command === 'addreply') {
        if (!text || !text.includes('|')) return reply(
            `📝 *Add Auto-Reply*\n\n` +
            `Usage: ${prefix}addreply <keyword> | <response>\n\n` +
            `Example:\n` +
            `• ${prefix}addreply hello | Hey there! 👋\n` +
            `• ${prefix}addreply rules | Please be respectful!\n\n` +
            `> Keyword matching is case-insensitive.`
        );
        const [rawKey, ...rest] = text.split('|');
        const keyword = rawKey.trim().toLowerCase();
        const response = rest.join('|').trim();
        if (!keyword || !response) return reply('❌ Both keyword and response are required.');
        if (keyword.length > 50) return reply('❌ Keyword too long (max 50 chars).');
        if (Object.keys(chat.autoreplies).length >= 50) return reply('❌ Max 50 auto-replies per group reached.');
        chat.autoreplies[keyword] = response;
        return reply(`✅ *Auto-reply added!*\n\n🔑 *Keyword:* ${keyword}\n💬 *Response:* ${response}`);
    }

    if (command === 'delreply' || command === 'removereply') {
        if (!q) return reply(`Usage: ${prefix}delreply <keyword>`);
        const keyword = q.trim().toLowerCase();
        if (!chat.autoreplies[keyword]) return reply(`❌ No auto-reply found for *${keyword}*.`);
        delete chat.autoreplies[keyword];
        return reply(`✅ Auto-reply for *${keyword}* deleted.`);
    }

    if (command === 'listreplies' || command === 'autoreplies' || command === 'replylist') {
        const list = Object.entries(chat.autoreplies || {});
        if (!list.length) return reply(`📋 *Auto-Replies*\n\nNo auto-replies set yet.\n\nUse *${prefix}addreply keyword | response* to add one.`);
        let text2 = `📋 *Auto-Replies (${list.length})*\n━━━━━━━━━━━━━━━━━\n`;
        list.forEach(([k, v], i) => {
            text2 += `${i + 1}. *${k}*\n   ↳ ${v.length > 60 ? v.slice(0, 60) + '...' : v}\n`;
        });
        return reply(text2);
    }

    if (command === 'clearreplies') {
        if (!isOwner && !isAdmins) return reply(global.mess.admin);
        const count = Object.keys(chat.autoreplies || {}).length;
        chat.autoreplies = {};
        return reply(`✅ Cleared *${count}* auto-reply(ies).`);
    }
};

eagleplug.command = ['addreply', 'delreply', 'removereply', 'listreplies', 'autoreplies', 'replylist', 'clearreplies'];
eagleplug.tags = ['group'];
eagleplug.help = ['addreply keyword | response', 'delreply keyword', 'listreplies', 'clearreplies'];

module.exports = eagleplug;
