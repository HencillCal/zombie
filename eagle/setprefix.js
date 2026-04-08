const { setPrefix, getPrefix, resetPrefix } = require('../library/lib/userprefix');

let eagleplug = async (m, { text, reply, prefix, command, senderNumber }) => {
    const current = getPrefix(senderNumber) || (Array.isArray(global.xprefix) ? global.xprefix[0] : global.xprefix) || '.';

    if (!text) return reply(
        `╭══〘 *🔧 SET PREFIX* 〙═⊷\n` +
        `┃❍ *Your Prefix:* [ ${current} ]\n` +
        `┃❍ *Global Prefix:* [ ${global.xprefix || '.'} ]\n` +
        `┃\n` +
        `┃ *Usage (personal):*\n` +
        `┃ • ${current}setprefix . → dot\n` +
        `┃ • ${current}setprefix ! → exclamation\n` +
        `┃ • ${current}setprefix 🤖 → emoji\n` +
        `┃ • ${current}setprefix noprefix → no prefix\n` +
        `┃ • ${current}setprefix reset → restore default\n` +
        `┃\n` +
        `┃ _Only affects YOUR messages_\n` +
        `┃ _Owners: use ${current}changeprefix to\n` +
        `┃  change prefix for ALL users_\n` +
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
        `┃❍ *Example:* ${text.trim()}${command}\n` +
        `╰══════════════════⊷\n` +
        `_Only your messages are affected_`
    );
};

eagleplug.command = ['setprefix', 'myprefix'];
eagleplug.tags = ['main'];
eagleplug.help = ['setprefix <symbol or emoji>'];

module.exports = eagleplug;
