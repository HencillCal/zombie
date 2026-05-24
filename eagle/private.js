let eagleplug = async (m, { isOwner, reply, conn }) => {
    if (!isOwner) return reply(global.mess.owner);

    const botNumber = conn.user.id.split('@')[0].split(':')[0];
    const setting = global.db.data.settings[botNumber];
    if (!setting) return reply('❌ Settings not loaded yet.');

    setting.isPublic = false;
    conn.public = false;
    await global.db.write();

    reply(
        `╭══〘 *BOT MODE* 〙═⊷\n` +
        `┃❍ *Mode:* 🔒 Private\n` +
        `┃❍ Only the owner can use commands.\n` +
        `┃❍ *Saved* — persists after restart.\n` +
        `╰══════════════════⊷`
    );
};
            
eagleplug.help = ['self']
eagleplug.tags = ['private']
eagleplug.command = ["private", "self", "selfmode"];
 
module.exports = eagleplug;
