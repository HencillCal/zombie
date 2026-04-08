const { generateProfilePicture } = require('../library/lib/function');
const fs = require('fs');

let eagleplug = async (m, { conn, command, reply, isOwner, isAdmins, isBotAdmins, mime, quoted }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);

    if (command === 'gcicon') {
        try {
            let pp = await conn.profilePictureUrl(m.chat, 'image');
            await conn.sendMessage(m.chat, {
                image: { url: pp },
                caption: '🖼️ *Group Profile Picture*'
            }, { quoted: m });
        } catch (e) {
            reply('❌ This group has no profile picture.');
        }

    } else if (command === 'seticon') {
        if (!isAdmins && !isOwner) return reply(global.mess.admin);
        if (!isBotAdmins) return reply(global.mess.botAdmin);
        if (!/image/.test(mime)) return reply('❌ Please send or reply to an image to set as group icon.');
        try {
            reply(global.mess.wait);
            let media = await conn.downloadAndSaveMediaMessage(quoted, 'gcicon');
            let { img } = await generateProfilePicture(fs.readFileSync(media));
            await conn.updateProfilePicture(m.chat, img);
            fs.unlinkSync(media);
            reply('✅ *Group icon updated successfully!*');
        } catch (e) {
            reply('❌ Failed to set group icon: ' + e.message);
        }

    } else if (command === 'removeicon') {
        if (!isAdmins && !isOwner) return reply(global.mess.admin);
        if (!isBotAdmins) return reply(global.mess.botAdmin);
        try {
            await conn.removeProfilePicture(m.chat);
            reply('✅ *Group icon removed successfully!*');
        } catch (e) {
            reply('❌ Failed to remove group icon: ' + e.message);
        }
    }
};

eagleplug.command = ['gcicon', 'seticon', 'removeicon'];
eagleplug.tags = ['group'];
eagleplug.help = ['gcicon', 'seticon (send/reply image)', 'removeicon'];

module.exports = eagleplug;
