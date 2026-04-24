const fs = require('fs');
const { generateProfilePicture } = require('../library/lib/function');

let eagleplug = async (m, { conn, isOwner, reply, mime, quoted }) => {
    if (!isOwner) return reply(global.mess.owner);

    if (/image/.test(mime)) {
        reply(global.mess.wait);
        try {
            // Download and save the media message
            let media = await conn.downloadAndSaveMediaMessage(quoted, 'pp_update');
            
            // Generate the square profile picture buffer
            let { img } = await generateProfilePicture(fs.readFileSync(media));
            
            // Update the bot's own profile picture
            await conn.updateProfilePicture(conn.user.id, img);
            
            // Cleanup the temporary file
            fs.unlinkSync(media);
            
            reply(global.mess.success);
        } catch (e) {
            console.error('[SETPP ERROR]', e);
            reply(global.mess.error);
        }
    } else {
        reply(`📷 *Set Profile Picture Usage:*\n\n• Send an image with caption *.setpp*\n• Reply to an image with command *.setpp*`);
    }
};

eagleplug.command = ['setpp', 'setdp', 'setpfp', 'setprofile'];
eagleplug.tags = ['owner'];
eagleplug.help = ['setpp (reply/send image)'];
eagleplug.owner = true;

module.exports = eagleplug;
