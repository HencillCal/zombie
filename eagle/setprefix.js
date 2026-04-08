const { setPrefix, getPrefix, resetPrefix } = require('../library/lib/userprefix');

let eagleplug = async (m, { text, reply, prefix, command, senderNumber }) => {
    const current = getPrefix(senderNumber) || (Array.isArray(global.xprefix) ? global.xprefix[0] : global.xprefix) || '.';

    if (!text) return reply(
        `╭══〘 *🔧 SET PREFIX* 〙═⊷\n` +
        `┃❍ *Your Prefix:* [ ${current} ]\n` +
        `┃\n` +
        `┃ *How to change:*\n` +
        `┃ • ${current}setprefix .   → dot (default)\n` +
        `┃ • ${current}setprefix !   → exclamation mark\n` +
        `┃ • ${current}setprefix #   → hash\n` +
        `┃ • ${current}setprefix 🤖  → any emoji\n` +
        `┃ • ${current}setprefix noprefix → no prefix\n` +
        `┃ • ${current}setprefix reset   → back to default\n` +
        `┃\n` +
        `┃ _Each user sets their own prefix._\n` +
        `┃ _Only YOUR messages are affected._\n` +
        `╰══════════════════⊷`
    );

    if (text.toLowerCase() === 'noprefix') {
        setPrefix(senderNumber, '');
        return reply(`✅ *Prefix removed!*\nYou can now use commands without any prefix.\n\n_Only affects your messages._`);
    }

    if (text.toLowerCase() === 'reset') {
        resetPrefix(senderNumber);
        const def = Array.isArray(global.xprefix) ? global.xprefix[0] : global.xprefix;
        return reply(`✅ *Prefix reset!*\nRestored to default: [ *${def}* ]`);
    }

    setPrefix(senderNumber, text.trim());
    reply(
        `╭══〘 *✅ PREFIX UPDATED* 〙═⊷\n` +
        `┃❍ *New Prefix:* [ ${text.trim()} ]\n` +
        `┃❍ *Try it:* ${text.trim()}menu\n` +
        `┃\n` +
        `┃ _Only your messages use this prefix_\n` +
        `┃ _Other users keep their own prefix_\n` +
        `╰══════════════════⊷`
    );
};

eagleplug.command = ['setprefix', 'changeprefix', 'myprefix'];
eagleplug.tags = ['main'];
eagleplug.help = ['setprefix <symbol or emoji>'];

module.exports = eagleplug;
