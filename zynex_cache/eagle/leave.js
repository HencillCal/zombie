/**
 * Create a new plugin file to handle leaving groups.
 */
let eagleplug = async (m, { conn, isOwner, reply }) => {
    if (!isOwner) return reply(global.mess.owner);
    if (!m.isGroup) return reply(global.mess.OnlyGrup);

    try {
        await reply("Goodbye everyone! 👋");
        await conn.groupLeave(m.chat);
    } catch (e) {
        reply(`Error: ${e.message}`);
    }
};

eagleplug.command = ["leave", "left"];
eagleplug.tags = ["owner"];
eagleplug.help = ["leave"];

module.exports = eagleplug;
