let eagleplug = async (m, { conn, reply, text, prefix, command, isOwner, isAdmins, isBotAdmins }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isOwner && !isAdmins) return reply(global.mess.admin);

    if (command === 'unmute') {
        try {
            await conn.groupSettingUpdate(m.chat, 'not_announcement');
            reply('🔓 Group has been *unmuted*. All members can send messages.');
        } catch (err) {
            console.error(err);
            const isPermErr = (err||e)?.message?.includes("not-authorized")||(err||e)?.message?.includes("forbidden")||(err||e)?.message?.includes("403"); reply(isPermErr ? global.mess.botAdmin : global.mess.error);
        }
        return;
    }

    if (!text) return reply(`*Usage:* ${prefix + command} <duration>\n\n*Examples:*\n${prefix + command} 30s (30 seconds)\n${prefix + command} 5m (5 minutes)\n${prefix + command} 1h (1 hour)`);

    let match = text.match(/^(\d+)(s|m|h)$/i);
    if (!match) return reply('❌ Invalid format. Use: number + s/m/h\nExample: 30m, 1h, 60s');

    let amount = parseInt(match[1]);
    let unit = match[2].toLowerCase();
    let ms;

    switch (unit) {
        case 's': ms = amount * 1000; break;
        case 'm': ms = amount * 60 * 1000; break;
        case 'h': ms = amount * 60 * 60 * 1000; break;
    }

    if (ms > 24 * 60 * 60 * 1000) return reply('❌ Maximum mute duration is 24 hours.');

    let durationText = `${amount}${unit === 's' ? ' seconds' : unit === 'm' ? ' minutes' : ' hours'}`;

    try {
        await conn.groupSettingUpdate(m.chat, 'announcement');
        reply(`🔇 Group has been *muted* for ${durationText}.\nOnly admins can send messages.`);

        setTimeout(async () => {
            try {
                await conn.groupSettingUpdate(m.chat, 'not_announcement');
                conn.sendMessage(m.chat, { text: `🔓 Mute timer expired. Group has been *unmuted*.` });
            } catch (err) {
                console.error('Failed to unmute group:', err);
            }
        }, ms);
    } catch (err) {
        console.error(err);
        const isPermErr = (err||e)?.message?.includes("not-authorized")||(err||e)?.message?.includes("forbidden")||(err||e)?.message?.includes("403"); reply(isPermErr ? global.mess.botAdmin : global.mess.error);
    }
};

eagleplug.help = ['mute', 'unmute'];
eagleplug.tags = ['group'];
eagleplug.command = ['mute', 'unmute'];

module.exports = eagleplug;
