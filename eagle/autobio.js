let eagleplug = async (m, { conn, text, reply, isPrimaryOwner, prefix, botNumber }) => {
    if (!isPrimaryOwner) return reply(global.mess.owner);

    // botNumber is the full JID (e.g. 254717459770@s.whatsapp.net) — same key used in db.data.settings
    const setting = global.db?.data?.settings?.[botNumber];

    if (!text) {
        const status = setting?.autobio ? 'ON' : 'OFF';
        return reply(
            `📝 *Auto Bio*\n\n` +
            `Status: *${status}*\n\n` +
            `Usage:\n` +
            `• *${prefix}autobio on* — enable auto bio\n` +
            `• *${prefix}autobio off* — disable auto bio\n` +
            `• *${prefix}autobio <text>* — set a custom bio right now`
        );
    }

    if (text.toLowerCase() === 'on') {
        if (setting) setting.autobio = true;
        return reply('✅ *Auto Bio enabled.* The bot will update its about every 5 minutes with runtime.');
    }

    if (text.toLowerCase() === 'off') {
        if (setting) setting.autobio = false;
        return reply('❌ *Auto Bio disabled.*');
    }

    // Custom one-time bio update
    try {
        await conn.updateProfileStatus(text);
        reply(`✅ *Bio updated!*\n\n📝 _${text}_`);
    } catch (e) {
        reply('❌ Failed to update bio: ' + e.message);
    }
};

eagleplug.command = ['autobio'];
eagleplug.tags    = ['owner'];
eagleplug.help    = ['autobio on/off', 'autobio <text>'];

module.exports = eagleplug;
