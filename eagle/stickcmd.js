/**
 * stickcmd — Save stickers with custom names and trigger them by command.
 * Also auto-responds when a saved sticker is sent in chat (via eagle.js passive hook).
 *
 * Storage: global.db.data.sticker[name] = { data: base64, sha: string, addedBy: jid, addedAt: ts, caption: string }
 * Detection key: stickerMessage.fileSha256 (base64)
 */

let eagleplug = async (m, { conn, reply, text, command, prefix, from, sender, pushname, quoted, mime }) => {
    const db = global.db;
    if (!db.data.sticker) db.data.sticker = {};
    const store = db.data.sticker;

    // ── .stickcmd list ───────────────────────────────────────────────────
    if (command === 'sticklist' || command === 'liststickers' || text === 'list') {
        const names = Object.keys(store);
        if (!names.length) return reply(`📭 No stickers saved yet.\n\nUse *.stickcmd add <name>* (reply to a sticker) to save one.`);
        const rows = names.map((n, i) => `┃ ${i + 1}. *${n}* — ${prefix}sc ${n}`).join('\n');
        return reply(
            `╭══〘 *🎭 SAVED STICKERS* 〙═⊷\n` +
            `┃❍ *Total:* ${names.length}\n` +
            `┃\n` +
            rows + `\n` +
            `┃\n` +
            `┃ Send: *${prefix}sc <name>*\n` +
            `╰══════════════════⊷`
        );
    }

    // ── .stickcmd del <name> / .stickcmd remove <name> ──────────────────
    if (command === 'stickdel' || text?.startsWith('del ') || text?.startsWith('remove ')) {
        const name = (command === 'stickdel' ? text : text.replace(/^(del|remove)\s+/, '')).trim().toLowerCase();
        if (!name) return reply(`❌ Provide a sticker name.\nExample: *.stickcmd del happy*`);
        if (!store[name]) return reply(`⚠️ No sticker named *${name}*.\nType *.sticklist* to see all saved stickers.`);
        delete store[name];
        return reply(`✅ Sticker *${name}* deleted.`);
    }

    // ── .stickcmd add <name> ─────────────────────────────────────────────
    if (command === 'stickadd' || text?.startsWith('add ')) {
        const rawName = (command === 'stickadd' ? text : text.replace(/^add\s+/, '')).trim().toLowerCase();
        if (!rawName) return reply(`❌ Provide a name.\nExample: *.stickcmd add happy*`);
        if (!/^[a-z0-9_-]{1,30}$/.test(rawName)) return reply(`❌ Name must be letters/numbers/dashes only, max 30 chars.`);
        if (!quoted) return reply(`❌ *Reply to a sticker* when using this command.`);
        if (!/webp/.test(mime)) return reply(`❌ The message you replied to is not a sticker.`);
        if (store[rawName]) return reply(`⚠️ A sticker named *${rawName}* already exists.\nUse *.stickcmd del ${rawName}* first to replace it.`);

        try {
            await conn.sendMessage(from, { react: { text: '⏳', key: m.key } });
            const buf = await quoted.download();
            const sha = quoted.message?.stickerMessage?.fileSha256
                ? Buffer.from(quoted.message.stickerMessage.fileSha256).toString('base64')
                : null;

            store[rawName] = {
                data: buf.toString('base64'),
                sha,
                addedBy: sender,
                addedAt: Date.now(),
                caption: `🎭 *${rawName}*`,
            };
            await conn.sendMessage(from, { react: { text: '✅', key: m.key } });
            return reply(
                `✅ Sticker saved as *${rawName}*!\n\n` +
                `Send it anytime with: *${prefix}sc ${rawName}*\n` +
                `Or: *${prefix}stickcmd ${rawName}*`
            );
        } catch (e) {
            await conn.sendMessage(from, { react: { text: '❌', key: m.key } });
            return reply(`❌ Failed to save sticker: ${e.message}`);
        }
    }

    // ── .stickcmd / .sc / .stickercmd (no subcommand = help or send) ────
    const name = text?.trim().toLowerCase();
    if (!name) {
        const count = Object.keys(store).length;
        return reply(
            `╭══〘 *🎭 STICKCMD* 〙═⊷\n` +
            `┃❍ *Saved stickers:* ${count}\n` +
            `┃\n` +
            `┃ *Save a sticker:*\n` +
            `┃   Reply to sticker + *${prefix}stickcmd add <name>*\n` +
            `┃\n` +
            `┃ *Send a sticker:*\n` +
            `┃   *${prefix}sc <name>*\n` +
            `┃   *${prefix}stickcmd <name>*\n` +
            `┃\n` +
            `┃ *Manage:*\n` +
            `┃   *${prefix}sticklist* — list all saved\n` +
            `┃   *${prefix}stickcmd del <name>* — delete\n` +
            `┃\n` +
            `┃ 💡 Bot also replies when a saved sticker\n` +
            `┃    is sent in chat — showing its name.\n` +
            `╰══════════════════⊷`
        );
    }

    // send sticker by name
    if (!store[name]) {
        return reply(
            `⚠️ No sticker named *${name}*.\n` +
            `Type *${prefix}sticklist* to see all saved stickers.`
        );
    }

    try {
        const buf = Buffer.from(store[name].data, 'base64');
        await conn.sendMessage(from, { sticker: buf }, { quoted: m });
    } catch (e) {
        reply(`❌ Failed to send sticker: ${e.message}`);
    }
};

eagleplug.command = ['stickcmd', 'stickercmd', 'sc', 'stickadd', 'stickdel', 'sticklist', 'liststickers'];
eagleplug.tags = ['sticker'];
eagleplug.help = ['stickcmd add <name> (reply sticker)', 'sc <name>', 'sticklist', 'stickcmd del <name>'];

module.exports = eagleplug;
