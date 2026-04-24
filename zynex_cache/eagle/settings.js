/**
 * SETTINGS PLUGIN
 * Command: .settings
 */

let eagleplug = async (m, { conn, reply, isOwner }) => {
    if (!isOwner) return reply('❌ This command is only for the Bot Owner.');
    
    const botNumber = conn.decodeJid ? conn.decodeJid(conn.user.id) : conn.user.id;
    const s = (global.db?.data?.settings || {})[botNumber] || {};
    
    let msg = `⚙️ *BOT SETTINGS*\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━\n\n`;
    msg += `📞 *Anticall:* ${s.anticall ? '✅ ON' : '❌ OFF'}\n`;
    msg += `📖 *Autoread:* ${s.autoread ? '✅ ON' : '❌ OFF'}\n`;
    msg += `👁️ *AutoView Status:* ${s.autoviewstatus ? '✅ ON' : '❌ OFF'}\n`;
    msg += `❤️ *AutoReact Status:* ${s.autoreactstatus ? '✅ ON' : '❌ OFF'}\n`;
    msg += `⌨️ *AutoTyping:* ${s.autoTyping ? '✅ ON' : '❌ OFF'}\n`;
    msg += `✍️ *AutoBio:* ${s.autobio ? '✅ ON' : '❌ OFF'}\n`;
    msg += `🛡️ *Only Group:* ${s.onlygrub ? '✅ ON' : '❌ OFF'}\n`;
    msg += `🔒 *Only PC:* ${s.onlypc ? '✅ ON' : '❌ OFF'}\n`;
    msg += `🟢 *Always Online:* ${s.online ? '✅ ON' : '❌ OFF'}\n`;
    msg += `🎨 *Menu Type:* ${s.menuType}\n\n`;
    msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `💡 _Use specific commands to toggle these (e.g., .anticall on, .autoread off)_`;

    return reply(msg);
};

eagleplug.command = ['settings', 'config'];
eagleplug.tags = ['owner'];
eagleplug.help = ['settings'];

module.exports = eagleplug;
