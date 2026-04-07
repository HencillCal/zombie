const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, q, prefix, isOwner, botNumber, db }) => {
    if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');

    let groups = {};
    try { groups = await conn.groupFetchAllParticipating(); } catch (_) {}
    const groupIds = Object.keys(groups);
    if (!groupIds.length) return reply(S('⚠️ No Groups', ['*Reason:* Bot is not in any groups.']));

    // ── gtext / grouptext ─────────────────────────────────────────────
    if (['gtext', 'grouptext'].includes(command)) {
        if (!q) return reply(S('📣 Group Text Cast', [`*Usage:* ${prefix}${command} <message>`]));
        await reply(S('📣 Broadcasting Text...', [`*Groups:* ${groupIds.length}`]));
        let success = 0, failed = 0;
        for (const id of groupIds) {
            try {
                await conn.sendMessage(id, { text: `╭══〘 *📣 BROADCAST* 〙═⊷\n┃❍ ${q}\n╰══════════════════` });
                success++;
                await new Promise(r => setTimeout(r, 500));
            } catch { failed++; }
        }
        return reply(S('✅ Broadcast Done', [`*Sent:* ✅ ${success}`, `*Failed:* ❌ ${failed}`]));
    }

    // ── gimage / groupimage ───────────────────────────────────────────
    if (['gimage', 'groupimage'].includes(command)) {
        const quoted = m.quoted || m;
        const mime = (quoted.msg || quoted).mimetype || '';
        if (!/image/.test(mime)) return reply(S('🖼️ Group Image Cast', [`*Usage:* Reply to an image with ${prefix}${command} [caption]`]));
        await reply(S('📣 Broadcasting Image...', [`*Groups:* ${groupIds.length}`]));
        const media = await quoted.download();
        let success = 0, failed = 0;
        for (const id of groupIds) {
            try {
                await conn.sendMessage(id, { image: media, caption: q || `📣 Broadcast from ${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'}` });
                success++;
                await new Promise(r => setTimeout(r, 800));
            } catch { failed++; }
        }
        return reply(S('✅ Broadcast Done', [`*Sent:* ✅ ${success}`, `*Failed:* ❌ ${failed}`]));
    }

    // ── gvideo / groupvideo ───────────────────────────────────────────
    if (['gvideo', 'groupvideo'].includes(command)) {
        const quoted = m.quoted || m;
        const mime = (quoted.msg || quoted).mimetype || '';
        if (!/video/.test(mime)) return reply(S('🎬 Group Video Cast', [`*Usage:* Reply to a video with ${prefix}${command} [caption]`]));
        await reply(S('📣 Broadcasting Video...', [`*Groups:* ${groupIds.length}`]));
        const media = await quoted.download();
        let success = 0, failed = 0;
        for (const id of groupIds) {
            try {
                await conn.sendMessage(id, { video: media, caption: q || `📣 Broadcast from ${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'}` });
                success++;
                await new Promise(r => setTimeout(r, 1000));
            } catch { failed++; }
        }
        return reply(S('✅ Broadcast Done', [`*Sent:* ✅ ${success}`, `*Failed:* ❌ ${failed}`]));
    }

    // ── gaudio / groupaudio ───────────────────────────────────────────
    if (['gaudio', 'groupaudio'].includes(command)) {
        const quoted = m.quoted || m;
        const mime = (quoted.msg || quoted).mimetype || '';
        if (!/audio/.test(mime)) return reply(S('🎵 Group Audio Cast', [`*Usage:* Reply to an audio with ${prefix}${command}`]));
        await reply(S('📣 Broadcasting Audio...', [`*Groups:* ${groupIds.length}`]));
        const media = await quoted.download();
        let success = 0, failed = 0;
        for (const id of groupIds) {
            try {
                await conn.sendMessage(id, { audio: media, mimetype: 'audio/mp4', ptt: false });
                success++;
                await new Promise(r => setTimeout(r, 800));
            } catch { failed++; }
        }
        return reply(S('✅ Broadcast Done', [`*Sent:* ✅ ${success}`, `*Failed:* ❌ ${failed}`]));
    }

    // ── gcast / groupcast ─────────────────────────────────────────────
    if (['gcast', 'groupcast'].includes(command)) {
        if (!q) return reply(S('📣 Group Cast', [
            `*Commands:*`,
            `${prefix}gtext — Text broadcast`,
            `${prefix}gimage — Image broadcast`,
            `${prefix}gvideo — Video broadcast`,
            `${prefix}gaudio — Audio broadcast`,
        ]));
    }
};

eagleplug.help = ['groupcast'];
eagleplug.tags = ['owner'];
eagleplug.command = ['gtext', 'grouptext', 'gimage', 'groupimage', 'gvideo', 'groupvideo', 'gaudio', 'groupaudio', 'gcast', 'groupcast'];
module.exports = eagleplug;
