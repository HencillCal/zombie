let eagleplug = async (m, { isOwner, reply, conn }) => {
    if (!isOwner) return reply(global.mess.owner);

    const botNumber = conn.user.id.split('@')[0].split(':')[0];
    const setting = global.db.data.settings[botNumber];
    if (!setting) return reply('❌ Settings not loaded yet.');

    setting.isPublic = true;
    conn.public = true;
    await global.db.write();

    reply(
        `╭══〘 *BOT MODE* 〙═⊷\n` +
        `┃❍ *Mode:* ✅ Public\n` +
        `┃❍ Everyone can use commands.\n` +
        `┃❍ *Saved* — persists after restart.\n` +
        `╰══════════════════⊷`
    );
};
            
eagleplug.help = ['public']
eagleplug.tags = ['public']
eagleplug.command = ["public", "publicmode"];
 
module.exports = eagleplug;
