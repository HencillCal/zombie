let eagleplug = async (m, { conn, text, reply, isOwner, prefix, command }) => {
    if (!isOwner) return reply(global.mess.owner);
    if (!text) return reply(`Usage: ${prefix + command} <tag message>\nThis tag will be used when tagging all members.\n\nCurrent tag: *${global.tagMessage || 'Not set'}*`);

    global.tagMessage = text;
    reply(`✅ *Tag message set successfully!*\n\n📌 New tag: _${text}_`);
};

eagleplug.command = ['settag'];
eagleplug.tags = ['owner'];
eagleplug.help = ['settag <message>'];

module.exports = eagleplug;
