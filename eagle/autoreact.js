const axios = require('axios');
let eagleplug = async (m, { conn, isOwner,reply,text }) => {
    if (!isOwner) return reply(mess.owner) 

    // Parse command for 'on' or 'off'
    const args = text.trim().split(' ')[0];
    if (!args || !["on", "off"].includes(args)) {
        return reply('⚠️ 𝚄𝚂𝙴: *autoreact on* 𝙾𝚁 *autoreact off*');
    }

    if (!global.autoReact) global.autoReact = {};

    // Set auto-react status based on command
    if (args === "on") {
        global.autoReact[m.chat] = true;
        return reply('🟢Autoreact  enabled ✅');
    } else if (args === "off") {
        global.autoReact[m.chat] = false;
        return reply('🔴 autoreact is off ❌');
    }
};
eagleplug.command = ['autoreact']
eagleplug.tags = ['autoreact']
eagleplug.help = ['autoreact']

module.exports = eagleplug;