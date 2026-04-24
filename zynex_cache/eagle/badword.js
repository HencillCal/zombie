let eagleplug = async (m, { conn, command, text, reply, isOwner, isAdmins, prefix, chatFrom }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    if (typeof global.db.data.chats[chatFrom] !== 'object') global.db.data.chats[chatFrom] = {};
    let chat = global.db.data.chats[chatFrom];
    if (!chat.badwords) chat.badwords = [];

    if (command === 'addbadword') {
        if (!text) return reply(`Usage: ${prefix}addbadword <word1>, <word2>, ...\n\nCurrent bad words: *${chat.badwords.length > 0 ? chat.badwords.join(', ') : 'None'}*`);
        let words = text.split(',').map(w => w.trim().toLowerCase()).filter(Boolean);
        let added = [];
        for (let w of words) {
            if (!chat.badwords.includes(w)) { chat.badwords.push(w); added.push(w); }
        }
        if (!added.length) return reply('⚠️ All those words are already in the bad word list.');
        reply(`✅ *Bad word(s) added:* ${added.join(', ')}\n\n📋 Total bad words: *${chat.badwords.length}*`);

    } else if (command === 'antibadword') {
        if (!text) return reply(
            `🚫 *Anti Bad Word*\n\nStatus: *${chat.antibadword ? 'ON' : 'OFF'}*\n\nUsage:\n• ${prefix}antibadword on/off\n• ${prefix}addbadword <word> — add a word\n• ${prefix}antibadword list — see all bad words\n• ${prefix}antibadword clear — clear all words`
        );
        let opt = text.toLowerCase().trim();
        if (opt === 'on') {
            chat.antibadword = true;
            reply(`✅ *Anti Bad Word is ON.* Messages with bad words will be deleted.\n\n📋 Filtering *${chat.badwords.length}* word(s).`);
        } else if (opt === 'off') {
            chat.antibadword = false;
            reply('❌ *Anti Bad Word is OFF.*');
        } else if (opt === 'list') {
            if (!chat.badwords.length) return reply('📭 No bad words in the list yet. Use .addbadword <word>');
            reply(`📋 *Bad Word List*\n\n${chat.badwords.map((w, i) => `${i + 1}. ${w}`).join('\n')}`);
        } else if (opt === 'clear') {
            chat.badwords = [];
            reply('🗑️ *Bad word list cleared.*');
        } else {
            reply(`Usage: ${prefix}antibadword on/off/list/clear`);
        }
    }
};

eagleplug.command = ['addbadword', 'antibadword'];
eagleplug.tags = ['group'];
eagleplug.help = ['addbadword <word>', 'antibadword on/off/list/clear'];

module.exports = eagleplug;
