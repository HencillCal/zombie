const updateDesc = (conn, chat, text) => {
    return Promise.race([
        conn.groupUpdateDescription(chat, text),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Request timed out')), 12000))
    ]);
};

let eagleplug = async (m, { conn, text, reply, isOwner, isAdmins, isBotAdmins, prefix, command }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);
    if (!isBotAdmins) return reply(global.mess.botAdmin);
    if (!text) return reply(`Usage: ${prefix + command} <new description>`);

    try {
        await updateDesc(conn, m.chat, text);
        reply(`✅ *Group description updated!*\n\n📝 _${text}_`);
    } catch (e) {
        if (e.message === 'conflict') {
            try {
                await new Promise(r => setTimeout(r, 1500));
                await updateDesc(conn, m.chat, text);
                return reply(`✅ *Group description updated!*\n\n📝 _${text}_`);
            } catch (e2) {
                return reply(`❌ Failed: ${e2.message}\n\n_Tip: Ensure bot is admin and the description is different from the current one._`);
            }
        }
        reply(`❌ Failed to update description: ${e.message}`);
    }
};

eagleplug.command = ['setdesc', 'setdescription', 'groupdesc', 'desc'];
eagleplug.tags = ['group'];
eagleplug.help = ['setdesc <text>'];

module.exports = eagleplug;
