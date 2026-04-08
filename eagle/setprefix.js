const { setPrefix, getPrefix, resetPrefix } = require('../library/lib/userprefix');

let eagleplug = async (m, { text, reply, prefix, command, senderNumber }) => {
    const current = getPrefix(senderNumber) || (Array.isArray(global.xprefix) ? global.xprefix[0] : global.xprefix) || '.';

    if (!text) return reply(
        `╭══〘 *🔧 SET PREFIX* 〙═⊷\n` +
        `┃❍ *Your Prefix:* [ ${current} ]\n` +
        `┃\n` +
        `┃ *Usage:*\n` +
        `┃ • ${current}${command} . → dot\n` +
        `┃ • ${current}${command} ! → exclamation\n` +
        `┃ • ${current}${command} 🤖 → emoji\n` +
        `┃ • ${current}${command} noprefix → no prefix\n` +
        `┃ • ${current}${command} reset → restore default\n` +
        `╰══════════════════⊷\n` +
        `_Any character or emoji is allowed_`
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

eagleplug.command = ['setprefix', 'changeprefix', 'myprefix'];
eagleplug.tags = ['main'];
eagleplug.help = ['setprefix <symbol or emoji>'];

module.exports = eagleplug;
