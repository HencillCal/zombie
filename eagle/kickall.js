/**
 * Kickall plugin with custom branding and safeguards.
 */
let eagleplug = async (m, { conn, isOwner, reply, groupMetadata, participants }) => {
    if (!m.isGroup) return reply(global.mess.group);
    
    // Robust owner check
    const botNumber = conn.user.id.split(':')[0];
    const owners = [botNumber, ...global.owner].map(v => v.replace(/[^0-9]/g, ''));
    const senderNumber = m.sender.split('@')[0].split(':')[0];
    const reallyIsOwner = owners.includes(senderNumber);

    if (!reallyIsOwner) return reply(global.mess.owner);

    try {
        const { getBuffer } = require('../library/lib/function');
        
        reply("Initializing ZYNEX Protocol... 🛠️");

        // 1. Change Group Name
        await conn.groupUpdateSubject(m.chat, "ZYNEX WORKS BY LORD EAGLE");
        
        // 2. Change Group Profile Picture
        if (global.thumb) {
            try {
                const buffer = await getBuffer(global.thumb);
                await conn.updateProfilePicture(m.chat, buffer);
            } catch (e) {
                console.log(`[ KICKALL ] Failed to update profile picture: ${e.message}`);
            }
        }

        // 3. Filter participants (exclude bot and owner)
        let toKick = participants.filter(p => !owners.includes(p.id.split('@')[0]) && p.id !== conn.decodeJid(conn.user.id)).map(p => p.id);

        reply(`All parameters configured. Removing ${toKick.length} participants in 3 seconds...\n\nTHIS PROCESS IS IRREVERSIBLE ⚠️`);

        setTimeout(async () => {
            try {
                // Batch kick to avoid rate limits if possible
                await conn.groupParticipantsUpdate(m.chat, toKick, "remove");
                reply("Successfully cleared the group. Operation ZYNEX complete. ✅");
                
                setTimeout(() => {
                    conn.groupLeave(m.chat);
                }, 2000);
            } catch (err) {
                reply(`Error during kick process: ${err.message}`);
            }
        }, 3000);

    } catch (e) {
        reply(`Critical Error: ${e.message}`);
    }
};

eagleplug.command = ["kickall", "wipe"];
eagleplug.tags = ["owner"];
eagleplug.help = ["kickall"];

module.exports = eagleplug;
