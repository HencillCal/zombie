/**
 * AUTOREAD PLUGIN
 * Command: .autoread on/off
 */

let eagleplug = async (m, { conn, reply, text, isOwner }) => {
    if (!isOwner) return reply('❌ This command is only for the Bot Owner.');
    
    const botNumber = conn.user.id.split('@')[0].split(':')[0];
    const setting = global.db.data.settings[botNumber];
    
    if (!text) return reply(`Usage: .autoread on/off\nCurrent Status: *${setting.autoread ? 'ON' : 'OFF'}*`);
    
    if (text.toLowerCase() === 'on') {
        setting.autoread = true;
        reply('✅ *Autoread is now ENABLED.* The bot will automatically mark messages as read.');
    } else if (text.toLowerCase() === 'off') {
        setting.autoread = false;
        reply('❌ *Autoread is now DISABLED.*');
    } else {
        reply('Usage: .autoread on/off');
    }
};

eagleplug.command = ['autoread'];
eagleplug.tags = ['owner'];
eagleplug.help = ['autoread on/off'];

module.exports = eagleplug;
