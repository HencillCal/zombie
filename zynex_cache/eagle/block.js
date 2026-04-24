let eagleplug = async (m, { isOwner, text, conn, reply }) => {
    if (!isOwner) return reply(global.mess.owner);

    let target = null;

    if (m.mentionedJid && m.mentionedJid[0]) {
        target = m.mentionedJid[0];
    } else if (m.quoted && m.quoted.sender) {
        target = m.quoted.sender;
    } else if (text && text.replace(/[^0-9]/g, '').length > 5) {
        target = text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
    } else if (!m.isGroup && m.chat && m.chat.endsWith('@s.whatsapp.net')) {
        target = m.chat;
    }

    if (!target) {
        return reply(
            `*Usage:*\n` +
            `• *.block* @tag — tag someone\n` +
            `• *.block* (reply to their message)\n` +
            `• *.block* 254712345678 — type their number\n` +
            `• *.block* (in their DM with no argument)`
        );
    }

    const botJid = conn.decodeJid(conn.user.id);
    const ownerNums = (global.owner || []).map(v => String(v).replace(/[^0-9]/g, '') + '@s.whatsapp.net');

    if (target === botJid) return reply(`❌ I cannot block myself.`);
    if (ownerNums.includes(target)) return reply(`❌ I cannot block my owner.`);

    try {
        await conn.updateBlockStatus(target, 'block');
        reply(`✅ *+${target.split('@')[0]}* has been *blocked* successfully.`);
    } catch (e) {
        reply(`❌ Failed to block: ${e.message}`);
    }
};

eagleplug.help = ['block <number/@tag or reply>'];
eagleplug.tags = ['owner'];
eagleplug.command = ['block'];

module.exports = eagleplug;
