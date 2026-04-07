const { S } = require('../library/lib/style');
const { getPrefix, setPrefix, resetPrefix } = require('../library/lib/userprefix');

const VALID_SYMBOLS = /^[°•π÷×¶∆£¢€¥®™+✓_=|~!?@#$%^&.©^/\\;:,<>@!*\-]{1,3}$/;

let eagleplug = async (m, { conn, reply, command, args, q, prefix, senderNumber, isOwner }) => {

    if (command === 'setprefix') {
        if (!q) {
            const current = getPrefix(senderNumber) || global.xprefix;
            return reply(S('⚙️ Set My Prefix', [
                `*Your Prefix:* ${current}`,
                `*Global Default:* ${global.xprefix}`,
                `*Usage:* ${prefix}setprefix <symbol>`,
                `*Reset:* ${prefix}setprefix reset`,
                '*Note:* Your prefix only affects your own commands'
            ]));
        }

        if (q.toLowerCase() === 'reset') {
            resetPrefix(senderNumber);
            return reply(S('✅ Prefix Reset', [
                `*Status:* Back to global default`,
                `*Prefix:* ${global.xprefix}`,
                `*Example:* ${global.xprefix}menu`
            ]));
        }

        if (!VALID_SYMBOLS.test(q)) {
            return reply(S('❌ Invalid Prefix', [
                '*Reason:* Must be 1-3 special characters',
                '*Allowed:* . ! # $ % & / \\ ; : , ? @ * - + = ~ | ^ etc.',
                `*Example:* ${prefix}setprefix !`
            ]));
        }

        setPrefix(senderNumber, q);
        return reply(S('✅ Prefix Set', [
            `*Your New Prefix:* ${q}`,
            `*Example:* ${q}menu`,
            '*Note:* Only your commands use this prefix',
            '*Reset:* Send: ' + q + 'setprefix reset'
        ]));
    }

    if (command === 'myprefix') {
        const current = getPrefix(senderNumber) || global.xprefix;
        const isCustom = !!getPrefix(senderNumber);
        return reply(S('⚙️ My Prefix', [
            `*Your Prefix:* ${current}`,
            `*Type:* ${isCustom ? 'Custom (personal)' : 'Default (global)'}`,
            `*Global Default:* ${global.xprefix}`,
            isCustom ? `*Reset:* ${current}setprefix reset` : `*Change:* ${current}setprefix <symbol>`
        ]));
    }

    if (command === 'prefixlist') {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        const { listAll } = require('../library/lib/userprefix');
        const all = listAll();
        const entries = Object.entries(all);
        if (!entries.length) return reply(S('📋 User Prefixes', ['No users have set a custom prefix yet.']));
        const list = entries.map(([num, px]) => `┃❍ *${num}* → ${px}`).join('\n');
        return reply(`╭══〘 *📋 USER PREFIXES* 〙═⊷\n┃❍ *Total:* ${entries.length}\n${list}\n╰══════════════════`);
    }
};

eagleplug.help = ['setprefix'];
eagleplug.tags = ['settings'];
eagleplug.command = ['setprefix', 'myprefix', 'prefixlist'];
module.exports = eagleplug;
