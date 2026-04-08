/**
 * Plugin to set or edit group name.
 */
let eagleplug = async (m, { conn, args, text, reply, isAdmins, isOwner, isBotAdmins }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);
    if (!isBotAdmins) return reply(global.mess.botAdmin);
    if (!text) return reply(`Please provide a new name for the group.\nExample: .setgcname ZYNEX HQ`);

    try {
        await conn.groupUpdateSubject(m.chat, text);
        reply(`Successfully changed group name to: *${text}*`);
    } catch (e) {
        console.error('[SETGCNAME ERROR]', e);
        reply(`Failed to change group name. Error: ${e.message}`);
    }
};

eagleplug.command = ['setgcname', 'setname', 'setsubject'];
eagleplug.tags = ['group'];
eagleplug.help = ['setgcname <new name>'];
eagleplug.group = true;
eagleplug.admin = true;

module.exports = eagleplug;
