let eagleplug = async (m, { reply, text, command, isAdmins, isOwner, isGroup, from }) => {
    if (!isGroup) return reply(`❌ Group only.`);
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);

    const chat = global.db?.data?.chats?.[from];
    if (!chat) return;

    const flags = {
        antiforward:  { key: 'antiforward',  label: '📤 Anti-Forward' },
        antisticker:  { key: 'antisticker',  label: '🎭 Anti-Sticker' },
        antiimg:      { key: 'antiimg',      label: '🖼️ Anti-Image' },
        antivideo:    { key: 'antivideo',    label: '🎬 Anti-Video' },
        antiaudio:    { key: 'antiaudio',    label: '🎵 Anti-Audio' },
        antidoc:      { key: 'antidoc',      label: '📄 Anti-Document' },
    };

    if (command === 'antimedia') {
        if (!text) {
            const status = Object.values(flags).map(f =>
                `┃ ${f.label}: ${chat[f.key] ? '🟢 ON' : '🔴 OFF'}`
            ).join('\n');
            return reply(
                `╭══〘 *🛡️ ANTI-MEDIA* 〙═⊷\n` +
                status + `\n` +
                `┃\n` +
                `┃ Toggle: *.antiforward on/off*\n` +
                `┃         *.antisticker on/off*\n` +
                `┃         *.antiimg on/off*\n` +
                `┃         *.antivideo on/off*\n` +
                `┃         *.antiaudio on/off*\n` +
                `┃         *.antidoc on/off*\n` +
                `╰══════════════════⊷`
            );
        }
        return;
    }

    const flag = flags[command];
    if (!flag) return;

    if (text === 'on') {
        chat[flag.key] = true;
        return reply(`✅ *${flag.label}* enabled — non-admins cannot send this type.`);
    }
    if (text === 'off') {
        chat[flag.key] = false;
        return reply(`❌ *${flag.label}* disabled.`);
    }
    const current = chat[flag.key] || false;
    chat[flag.key] = !current;
    reply(`${!current ? '✅' : '❌'} *${flag.label}* ${!current ? 'enabled' : 'disabled'}.`);
};

eagleplug.command = ['antimedia', 'antiforward', 'antisticker', 'antiimg', 'antiimage', 'antivideo', 'antiaudio', 'antidoc'];
eagleplug.tags = ['group'];
eagleplug.help = ['antimedia', 'antiforward on/off', 'antisticker on/off', 'antiimg on/off'];
module.exports = eagleplug;
