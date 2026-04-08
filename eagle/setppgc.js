const fs = require('fs');
const { generateProfilePicture } = require('../library/lib/function');

let eagleplug = async (m, { conn, isOwner, reply, isAdmins, isBotAdmins, mime, quoted }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    if (/image/.test(mime)) {
        reply(global.mess.wait);
        try {
            let media = await conn.downloadAndSaveMediaMessage(quoted, 'ppgc');
            let { img } = await generateProfilePicture(fs.readFileSync(media));
            await conn.updateProfilePicture(m.chat, img);
            fs.unlinkSync(media);
            reply(global.mess.success);
        } catch (e) {
            console.error('[SETPPGC ERROR]', e);
            const isPermErr = (err||e)?.message?.includes("not-authorized")||(err||e)?.message?.includes("forbidden")||(err||e)?.message?.includes("403"); reply(isPermErr ? global.mess.botAdmin : global.mess.error);
        }
    } else {
        reply(`📷 *Set Group Profile Picture Usage:*\n\n• Send an image with caption *.setppgc*\n• Reply to an image with command *.setppgc*`);
    }
};

eagleplug.command = ['setppgc', 'setppgroup', 'setgcprofile'];
eagleplug.tags = ['group'];
eagleplug.help = ['setppgc (reply/send image)'];
eagleplug.group = true;
eagleplug.admin = true;

module.exports = eagleplug;
