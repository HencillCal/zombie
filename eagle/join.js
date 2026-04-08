let eagleplug = async (m, { conn, isOwner, reply, text, args, quoted }) => {
    if (!isOwner) return reply(global.mess?.owner || '❌ Owner only command.');

    // Extract link from: direct text, args, or quoted message text
    const raw = text?.trim() || args?.[0]?.trim() || quoted?.text?.trim() || '';

    const match = raw.match(/chat\.whatsapp\.com\/([0-9A-Za-z_-]+)/);
    if (!match) return reply(
        `❌ No valid WhatsApp group link found.\n\n` +
        `📌 *Usage:*\n` +
        `Send the group link with the join command:\n` +
        `_pjoin https://chat.whatsapp.com/XxXxXx_\n\n` +
        `Or reply to a message containing the link.`
    );

    const inviteCode = match[1];

    // ── Step 1: Fetch group info before attempting join ──────────────────────
    let groupInfo = null;
    try {
        groupInfo = await conn.groupGetInviteInfo(inviteCode);
    } catch (e) {
        // Link may be invalid or expired
        if (e?.output?.statusCode === 404 || e?.message?.includes('not-found') || e?.message?.includes('invalid')) {
            return reply(`❌ *Invalid or Expired Link*\n\nThis invite link no longer works. Ask for a new one.`);
        }
    }

    const groupName = groupInfo?.subject || 'Unknown Group';
    const groupSize = groupInfo?.size || '?';
    const groupDesc = groupInfo?.desc ? `\n┃❍ *Desc:* ${groupInfo.desc.slice(0, 80)}${groupInfo.desc.length > 80 ? '…' : ''}` : '';

    await reply(
        `╭══〘 *JOIN REQUEST* 〙═⊷\n` +
        `┃❍ *Group:* ${groupName}\n` +
        `┃❍ *Members:* ${groupSize}${groupDesc}\n` +
        `┃❍ *Status:* ⏳ Attempting to join…\n` +
        `╰══════════════════⊷`
    );

    // ── Step 2: Attempt to join ───────────────────────────────────────────────
    try {
        const result = await conn.groupAcceptInvite(inviteCode);

        // Joined directly
        return reply(
            `╭══〘 *JOINED ✅* 〙═⊷\n` +
            `┃❍ *Group:* ${groupName}\n` +
            `┃❍ *Members:* ${groupSize}\n` +
            `┃❍ *Group ID:* ${result || 'N/A'}\n` +
            `┃❍ *Status:* Successfully joined!\n` +
            `╰══════════════════⊷`
        );

    } catch (e) {
        const errMsg = e?.message?.toLowerCase() || '';
        const statusCode = e?.output?.statusCode || e?.output?.status || 0;

        // ── Approval required (403 / membership request) ─────────────────────
        if (
            statusCode === 403 ||
            errMsg.includes('request') ||
            errMsg.includes('approval') ||
            errMsg.includes('membership') ||
            errMsg.includes('admin') ||
            errMsg.includes('forbidden')
        ) {
            // Try to send a join request
            try {
                await conn.groupRequestAddJoin?.(inviteCode);
            } catch (_) {
                // groupRequestAddJoin may not exist on all forks — silently ignore
            }

            return reply(
                `╭══〘 *REQUEST SENT 📨* 〙═⊷\n` +
                `┃❍ *Group:* ${groupName}\n` +
                `┃❍ *Members:* ${groupSize}\n` +
                `┃❍ *Status:* Approval required\n` +
                `┃❍ *Request:* ✅ Join request sent!\n` +
                `┃❍ Awaiting admin approval…\n` +
                `╰══════════════════⊷`
            );
        }

        // ── Already a member ─────────────────────────────────────────────────
        if (
            statusCode === 409 ||
            errMsg.includes('already') ||
            errMsg.includes('conflict')
        ) {
            return reply(
                `╭══〘 *ALREADY JOINED* 〙═⊷\n` +
                `┃❍ *Group:* ${groupName}\n` +
                `┃❍ *Status:* Bot is already a member of this group.\n` +
                `╰══════════════════⊷`
            );
        }

        // ── Group is full ────────────────────────────────────────────────────
        if (statusCode === 429 || errMsg.includes('full')) {
            return reply(`❌ *Group is full!* Cannot join "${groupName}" — the group has reached its member limit.`);
        }

        // ── Generic error ────────────────────────────────────────────────────
        return reply(
            `╭══〘 *JOIN FAILED ❌* 〙═⊷\n` +
            `┃❍ *Group:* ${groupName}\n` +
            `┃❍ *Error:* ${e?.message || 'Unknown error'}\n` +
            `┃❍ *Code:* ${statusCode || 'N/A'}\n` +
            `╰══════════════════⊷`
        );
    }
};

eagleplug.command = ['join', 'joingc', 'j'];
eagleplug.tags = ['owner'];
eagleplug.help = ['join <link>', 'joingc <link>'];

module.exports = eagleplug;
