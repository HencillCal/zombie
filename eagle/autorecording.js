let eagleplug = async (m, { conn, command, text, reply, isOwner, prefix, args }) => {
    if (!isOwner) return reply(global.mess.owner);
    if (!args[0]) return reply(`Usage: ${prefix + command} on/off\nStatus: *${global.autoRecording ? 'ON' : 'OFF'}*`);

    if (args[0] === 'on') {
        global.autoRecording = true;
        reply('✅ *Auto Recording* presence is now *ON*. The bot will always appear as recording audio.');
    } else if (args[0] === 'off') {
        global.autoRecording = false;
        reply('❌ *Auto Recording* presence is now *OFF*.');
    } else {
        reply(`Usage: ${prefix + command} on/off`);
    }
};

eagleplug.command = ['autorecording', 'autorecord'];
eagleplug.tags = ['owner'];
eagleplug.help = ['autorecording on/off'];

module.exports = eagleplug;
