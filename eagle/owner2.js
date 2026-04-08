const { S } = require('../library/lib/style');
const fs = require('fs');
const path = require('path');

let eagleplug = async (m, { conn, reply, sendBtn, command, args, q, prefix, isOwner, isMainOwner, botNumber, sender, db, setting, participants }) => {

    // ── self / public toggle ──────────────────────────────────────────
    if (command === 'self') {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        setting.public = false;
        return reply(S('🔒 Self Mode', ['*Status:* Bot will only respond to owner', '*Tip:* Use .public to allow everyone']));
    }

    // ── setdp / dp ────────────────────────────────────────────────────
    if (['setdp', 'dp'].includes(command)) {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        const quoted = m.quoted || m;
        const mime = (quoted.msg || quoted).mimetype || '';
        if (!/image/.test(mime)) return reply(S('🖼️ Set Profile Picture', [`*Usage:* Reply to an image with ${prefix}setdp`]));
        try {
            const media = await quoted.download();
            await conn.updateProfilePicture(botNumber + '@s.whatsapp.net', media);
            return reply(S('✅ Profile Picture', ['*Status:* Bot profile picture updated!']));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── setpp / setpfp / setprofile ───────────────────────────────────
    if (['setpp', 'setpfp', 'setprofile'].includes(command)) {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        const quoted = m.quoted || m;
        const mime = (quoted.msg || quoted).mimetype || '';
        if (!/image/.test(mime)) return reply(S('🖼️ Set Profile Picture', [`*Usage:* Reply to an image with ${prefix}setpp`]));
        try {
            const media = await quoted.download();
            await conn.updateProfilePicture(sender, media);
            return reply(S('✅ Profile Picture', ['*Status:* Your profile picture updated!']));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── getdp / pfp ───────────────────────────────────────────────────
    if (['getdp', 'pfp'].includes(command)) {
        try {
            const jid = m.quoted ? m.quoted.sender : (args[0] ? args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net' : sender);
            const ppUrl = await conn.profilePictureUrl(jid, 'image').catch(() => global.thumb);
            return conn.sendMessage(m.chat, { image: { url: ppUrl }, caption: S('🖼️ Profile Picture', [`*User:* ${jid.split('@')[0]}`]) }, { quoted: m });
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message || 'No profile picture found'}`]));
        }
    }

    // ── unblock ───────────────────────────────────────────────────────
    if (command === 'unblock') {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        const jid = m.quoted ? m.quoted.sender : (args[0] ? args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
        if (!jid) return reply(S('🔓 Unblock', [`*Usage:* Reply to a message or ${prefix}unblock <number>`]));
        try {
            await conn.updateBlockStatus(jid, 'unblock');
            return reply(S('✅ Unblocked', [`*User:* ${jid.split('@')[0]}`, '*Status:* Successfully unblocked']));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── anticall ──────────────────────────────────────────────────────
    if (command === 'anticall') {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        if (!args[0]) return reply(S('📵 Anti Call', [`*Usage:* ${prefix}anticall on/off`]));
        if (args[0] !== 'on' && args[0] !== 'off') return reply('Use on or off');
        setting.anticall = args[0] === 'on';
        return reply(S('✅ Anti Call', [`*Status:* ${args[0].toUpperCase()}`, '*Info:* Bot will auto-reject incoming calls when ON']));
    }

    // ── autoread ─────────────────────────────────────────────────────
    if (command === 'autoread') {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        if (!args[0]) return reply(S('👁️ Auto Read', [`*Usage:* ${prefix}autoread on/off`]));
        if (args[0] !== 'on' && args[0] !== 'off') return reply('Use on or off');
        setting.autoRead = args[0] === 'on';
        return reply(S('✅ Auto Read', [`*Status:* ${args[0].toUpperCase()}`, '*Info:* Bot will auto-read all messages when ON']));
    }

    // ── changeprefix ─────────────────────────────────────────────────
    if (command === 'changeprefix') {
        if (!isMainOwner) return reply(global.mess?.owner || '❌ Owner only.');
        if (!args[0]) return reply(S('🔧 Change Prefix', [
            `*Usage:* ${prefix}changeprefix <new_prefix>`,
            `*Current global prefix:* ${global.xprefix || '.'}`,
            `*Note:* This changes the prefix for ALL users (global)`,
            `*Tip:* Use ${prefix}setprefix for your personal prefix only`,
        ]));
        const newPrefix = args[0].trim().slice(0, 3);
        global.xprefix = newPrefix;
        setting.prefix = newPrefix;
        try {
            const cfgPath = path.resolve(__dirname, '../config.json');
            const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
            cfg.prefix = newPrefix;
            fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
        } catch (e) {
            console.error('[changeprefix] Failed to save to config.json:', e.message);
        }
        return reply(S('✅ Global Prefix Changed', [
            `*New Prefix:* [ ${newPrefix} ]`,
            `*Example:* ${newPrefix}menu`,
            `*Affects:* All users who haven't set a personal prefix`,
            `*Persists:* Yes — survives bot restarts`,
        ]));
    }

    // ── listgc ────────────────────────────────────────────────────────
    if (command === 'listgc') {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        try {
            const groups = await conn.groupFetchAllParticipating();
            const list = Object.values(groups).map((g, i) => `┃❍ *${i+1}.* ${g.subject} (${g.id.split('@')[0]})`).join('\n');
            return reply(`╭══〘 *👥 GROUP LIST* 〙═⊷\n┃❍ *Total:* ${Object.keys(groups).length}\n${list || '┃❍ No groups found'}\n╰══════════════════`);
        } catch (e) {
            return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
        }
    }

    // ── listpc ────────────────────────────────────────────────────────
    if (command === 'listpc') {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        try {
            const chats = await conn.groupFetchAllParticipating();
            const privChats = Object.keys(conn.store?.chats?.all?.() || {}).filter(id => !id.includes('@g.us'));
            return reply(S('📩 Private Chats', [
                `*Total DMs tracked:* ${privChats.length}`,
                `*Note:* Full private chat listing requires store access`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
        }
    }

    // ── rename (change bot display name) ─────────────────────────────
    if (command === 'rename') {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        if (!q) return reply(S('✏️ Rename', [`*Usage:* ${prefix}rename <new name>`]));
        try {
            await conn.updateProfileName(q);
            return reply(S('✅ Name Updated', [`*New Name:* ${q}`]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── ban / unban ───────────────────────────────────────────────────
    if (['ban', 'unban'].includes(command)) {
        if (!isMainOwner) return reply(global.mess?.owner || '❌ Owner only.');
        const jid = m.quoted ? m.quoted.sender : (args[0] ? args[0].replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
        if (!jid) return reply(S(`${command === 'ban' ? '🚫' : '✅'} ${command}`, [`*Usage:* Reply to a message or ${prefix}${command} <number>`]));
        if (!db.data.users) db.data.users = {};
        if (!db.data.users[jid]) db.data.users[jid] = {};
        db.data.users[jid].banned = command === 'ban';
        return reply(S(command === 'ban' ? '🚫 User Banned' : '✅ User Unbanned', [
            `*User:* ${jid.split('@')[0]}`,
            `*Status:* ${command === 'ban' ? 'Banned from using bot' : 'Access restored'}`,
        ]));
    }

    // ── buglog / clearbuglog ──────────────────────────────────────────
    if (command === 'buglog') {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        const reports = db.data.bugReports || [];
        if (!reports.length) return reply(S('🐛 Bug Log', ['*Status:* No bug reports found.']));
        const list = reports.slice(-10).map((r, i) => `┃❍ *${i+1}.* ${r.user}: ${r.msg}`).join('\n');
        return reply(`╭══〘 *🐛 BUG LOG* 〙═⊷\n┃❍ *Total:* ${reports.length}\n${list}\n╰══════════════════`);
    }

    if (command === 'clearbuglog') {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        db.data.bugReports = [];
        return reply(S('✅ Bug Log Cleared', ['*Status:* All bug reports have been removed.']));
    }

    // ── settag ────────────────────────────────────────────────────────
    if (command === 'settag') {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        if (!q) return reply(S('🏷️ Set Tag', [`*Usage:* ${prefix}settag <message>`, `*Current:* ${setting.tagMessage || 'Not set'}`]));
        setting.tagMessage = q;
        return reply(S('✅ Tag Message Set', [`*Message:* ${q}`]));
    }

    // ── setcallprivacy ────────────────────────────────────────────────
    if (command === 'setcallprivacy') {
        if (!isOwner) return reply(global.mess?.owner || '❌ Owner only.');
        return reply(S('📵 Call Privacy', ['*Note:* Call privacy is managed via anticall setting', `*Usage:* ${prefix}anticall on/off`]));
    }
};

eagleplug.help = ['owner2'];
eagleplug.tags = ['owner'];
eagleplug.command = ['self', 'setdp', 'dp', 'setpp', 'setpfp', 'setprofile', 'getdp', 'pfp', 'unblock', 'anticall', 'autoread', 'autorecording', 'changeprefix', 'listgc', 'listpc', 'rename', 'ban', 'unban', 'buglog', 'clearbuglog', 'settag', 'setcallprivacy'];
module.exports = eagleplug;
