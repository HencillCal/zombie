let eagleplug = async (m, { conn, command, text, reply, isOwner, isAdmins, isBotAdmins, prefix }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);
    if (!isBotAdmins) return reply(global.mess.botAdmin);

    if (command === 'close') {
        try {
            await conn.groupSettingUpdate(m.chat, 'announcement');
            reply('🔒 *Group closed!* Only admins can now send messages.');
        } catch (e) {
            reply('❌ Failed to close group: ' + e.message);
        }

    } else if (command === 'open') {
        try {
            await conn.groupSettingUpdate(m.chat, 'not_announcement');
            reply('🔓 *Group opened!* All members can now send messages.');
        } catch (e) {
            reply('❌ Failed to open group: ' + e.message);
        }

    } else if (command === 'editinfo') {
        if (!text) return reply(`Usage: ${prefix}editinfo admin/all\n\n• admin — only admins can edit group info\n• all — all members can edit group info`);
        let val = text.toLowerCase().trim();
        if (val === 'admin') {
            await conn.groupSettingUpdate(m.chat, 'locked');
            reply('🔒 *Group info editing restricted to admins only.*');
        } else if (val === 'all') {
            await conn.groupSettingUpdate(m.chat, 'unlocked');
            reply('🔓 *Group info editing allowed for all members.*');
        } else {
            reply(`Usage: ${prefix}editinfo admin/all`);
        }
    }
};

eagleplug.command = ['close', 'open', 'editinfo'];
eagleplug.tags = ['group'];
eagleplug.help = ['close', 'open', 'editinfo admin/all'];

module.exports = eagleplug;
