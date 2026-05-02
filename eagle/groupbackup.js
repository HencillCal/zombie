let eagleplug = async (m, { conn, reply, command, isAdmins, isOwner, isGroup, from, participants, groupMetadata }) => {
    if (!isGroup) return reply(`❌ Group only.`);
    if (!isAdmins && !isOwner) return reply(global.mess?.admin || `❌ Admins only.`);

    if (command === 'groupbackup') {
        if (!participants?.length) return reply(`❌ Could not fetch member list.`);

        const vcf = participants.map(p => {
            const num = p.id.split('@')[0].split(':')[0].replace(/[^0-9]/g, '');
            const role = p.admin === 'superadmin' ? 'Owner' : p.admin === 'admin' ? 'Admin' : 'Member';
            return `BEGIN:VCARD\nVERSION:3.0\nFN:+${num} (${role})\nTEL;TYPE=CELL:+${num}\nEND:VCARD`;
        }).join('\n');

        const buf = Buffer.from(vcf, 'utf-8');
        const gcName = groupMetadata?.subject?.replace(/[^a-zA-Z0-9]/g, '_') || 'group_backup';

        await conn.sendMessage(from, {
            document: buf,
            mimetype: 'text/vcard',
            fileName: `${gcName}_${Date.now()}.vcf`,
            caption:
                `╭══〘 *📦 GROUP BACKUP* 〙═⊷\n` +
                `┃❍ *Group:* ${groupMetadata?.subject || 'N/A'}\n` +
                `┃❍ *Members:* ${participants.length}\n` +
                `┃❍ *Format:* VCF (contacts file)\n` +
                `╰══════════════════⊷\n` +
                `> Open this file to save all contacts.`
        }, { quoted: m });
        return;
    }

    if (command === 'memberslist' || command === 'exportmembers') {
        if (!participants?.length) return reply(`❌ Could not fetch member list.`);

        const lines = participants.map((p, i) => {
            const num = p.id.split('@')[0].split(':')[0];
            const role = p.admin === 'superadmin' ? '👑' : p.admin === 'admin' ? '🛡️' : '👤';
            return `${i + 1}. ${role} +${num}`;
        }).join('\n');

        const buf = Buffer.from(lines, 'utf-8');
        const gcName = groupMetadata?.subject?.replace(/[^a-zA-Z0-9]/g, '_') || 'members';

        await conn.sendMessage(from, {
            document: buf,
            mimetype: 'text/plain',
            fileName: `${gcName}_members.txt`,
            caption: `📋 *${groupMetadata?.subject}* — ${participants.length} members`
        }, { quoted: m });
    }
};

eagleplug.command = ['groupbackup', 'backupgc', 'memberslist', 'exportmembers'];
eagleplug.tags = ['group'];
eagleplug.help = ['groupbackup', 'memberslist'];
module.exports = eagleplug;
