const fs = require('fs');
const os = require('os');

function getPluginCount() {
    try {
        return fs.readdirSync('./eagleplugs').filter(f => f.endsWith('.js')).length;
    } catch (e) {
        return 0;
    }
}

function getTotalCommands() {
    try {
        let total = 0;
        const handlerText = fs.readFileSync('./eaglehandler.js', 'utf8');
        total += (handlerText.match(/case '/g) || []).length;
        const files = fs.readdirSync('./eagleplugs').filter(f => f.endsWith('.js'));
        for (const file of files) {
            try {
                const plugin = require(`./${file}`);
                if (plugin && plugin.command) {
                    total += Array.isArray(plugin.command) ? plugin.command.length : 1;
                }
            } catch (err) {}
        }
        return total;
    } catch (e) {
        return 'Unknown';
    }
}

function runtime(seconds) {
    seconds = Number(seconds);
    var d = Math.floor(seconds / (3600 * 24));
    var h = Math.floor(seconds % (3600 * 24) / 3600);
    var m = Math.floor(seconds % 3600 / 60);
    var s = Math.floor(seconds % 60);
    var dDisplay = d > 0 ? d + (d == 1 ? ' day, ' : ' days, ') : '';
    var hDisplay = h > 0 ? h + (h == 1 ? ' hour, ' : ' hours, ') : '';
    var mDisplay = m > 0 ? m + (m == 1 ? ' minute, ' : ' minutes, ') : '';
    var sDisplay = s > 0 ? s + (s == 1 ? ' second' : ' seconds') : '';
    return dDisplay + hDisplay + mDisplay + sDisplay || '0 seconds';
}

let eagleplug = async (m, { conn, reply, prefix }) => {
    const botName = global.botname || 'ZYNEX';
    const ownerName = global.ownername || 'LORD EAGLE';
    const ownerNumber = global.owner?.[0] || '254717459770';
    const botVersion = global.botversion || '1.0.0';
    const totalCmds = getTotalCommands();
    const totalPlugs = getPluginCount();
    const mode = global.public ? 'Public' : 'Private';
    const prefixChar = prefix || global.prefix || '.';
    const uptime = runtime(process.uptime());
    const now = new Date().toLocaleString('en-GB', { timeZone: 'Africa/Nairobi', dateStyle: 'full', timeStyle: 'medium' });

    let msg = `╔══════════════════════════════╗\n`;
    msg += `║   🤖 *${botName} — PROFILE*\n`;
    msg += `╠══════════════════════════════╣\n\n`;

    msg += `👤 *IDENTITY*\n`;
    msg += `│ Name: ${botName}\n`;
    msg += `│ Version: ${botVersion}\n`;
    msg += `│ Prefix: ${prefixChar}\n`;
    msg += `│ Mode: ${mode}\n\n`;

    msg += `👑 *OWNER*\n`;
    msg += `│ Name: ${ownerName}\n`;
    msg += `│ Number: +${ownerNumber}\n\n`;

    msg += `📊 *COMMANDS*\n`;
    msg += `│ Plugins: ${totalPlugs}\n`;
    msg += `│ Total Commands: ${totalCmds}\n\n`;

    msg += `⏱️ *RUNTIME*\n`;
    msg += `│ Uptime: ${uptime}\n`;
    msg += `│ Current Time: ${now}\n\n`;

    msg += `╚══════════════════════════════╝\n`;
    msg += `_Use ${prefixChar}menu to see all commands_`;

    return reply(msg);
};

eagleplug.command = ['botinfo', 'info'];
eagleplug.tags = ['main'];
eagleplug.help = ['botinfo'];

module.exports = eagleplug;
