/**
 * ANTICALL PLUGIN
 * Command: .anticall on/off
 */

let eagleplug = async (m, { conn, reply, text, isOwner }) => {
    if (!isOwner) return reply('❌ This command is only for the Bot Owner.');
    
    const botNumber = conn.user.id.split('@')[0].split(':')[0];
    const setting = global.db.data.settings[botNumber];
    
    if (!text) return reply(`Usage: .anticall on/off\nCurrent Status: *${setting.anticall ? 'ON' : 'OFF'}*`);
    
    if (text.toLowerCase() === 'on') {
        setting.anticall = true;
        reply('✅ *Anticall is now ENABLED.* Incoming calls will be automatically rejected.');
    } else if (text.toLowerCase() === 'off') {
        setting.anticall = false;
        reply('❌ *Anticall is now DISABLED.*');
    } else {
        reply('Usage: .anticall on/off');
    }
};

eagleplug.command = ['anticall'];
eagleplug.tags = ['owner'];
eagleplug.help = ['anticall on/off'];

module.exports = eagleplug;
