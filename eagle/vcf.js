const fs = require('fs');
const path = require('path');

let eagleplug = async (m, { conn, reply, isOwner, isAdmins, participants, groupMetadata }) => {
    if (!m.isGroup) return reply(global.mess.OnlyGrup);
    if (!isAdmins && !isOwner) return reply(global.mess.admin);

    reply('⏳ Generating VCF contact file...');

    let groupName = groupMetadata?.subject || 'Group';
    let vcfContent = '';

    for (let p of participants) {
        let num = p.id.split('@')[0];
        vcfContent += `BEGIN:VCARD\nVERSION:3.0\nFN:${num}\nTEL;TYPE=CELL:+${num}\nEND:VCARD\n`;
    }

    let filePath = path.join('./tmp', `${groupName.replace(/\s+/g, '_')}_members.vcf`);
    if (!fs.existsSync('./tmp')) fs.mkdirSync('./tmp');
    fs.writeFileSync(filePath, vcfContent);

    await conn.sendMessage(m.chat, {
        document: fs.readFileSync(filePath),
        mimetype: 'text/vcard',
        fileName: `${groupName}_members.vcf`,
        caption: `📇 *VCF Contact File*\n\n👥 Group: *${groupName}*\n👤 Members: *${participants.length}*`
    }, { quoted: m });

    fs.unlinkSync(filePath);
};

eagleplug.command = ['vcf', 'vcard'];
eagleplug.tags = ['group'];
eagleplug.help = ['vcf'];

module.exports = eagleplug;
