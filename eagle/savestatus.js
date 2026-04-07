const { S } = require('../library/lib/style');
const os = require('os');

let eagleplug = async (m, { conn, reply, sendBtn, prefix, command, quoted, mime, sender, botNumber, db }) => {

    // ── test ──────────────────────────────────────────────────────────
    if (command === 'test') {
        return sendBtn('✅ Test', `╭══〘 *✅ TEST* 〙═⊷\n┃❍ *Status:* Bot is alive and responding!\n┃❍ *Sender:* ${sender.split('@')[0]}\n╰══════════════════⊷`, [
            { id: `${prefix}ping`, text: '⚡ Ping' },
            { id: `${prefix}alive`, text: '🤖 Alive' },
        ]);
    }

    // ── info / sc / script ───────────────────────────────────────────
    if (['info', 'sc', 'script'].includes(command)) {
        return sendBtn('📋 Bot Info', `╭══〘 *📋 BOT INFO* 〙═⊷\n┃❍ *Name:* ${global.botname || '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'}\n┃❍ *Version:* ${global.botversion || '2.0.0'}\n┃❍ *Owner:* ${global.ownername || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘'}\n┃❍ *Language:* Node.js\n┃❍ *Library:* toxic-baileys\n┃❍ *Repo:* https://github.com/lordeagle-tech/zynexv2\n╰══════════════════⊷`, [
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '💻 Source Code', url: 'https://github.com/lordeagle-tech/zynexv2' }) },
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Channel', url: 'https://t.me/Eagle1591' }) },
        ]);
    }

    // ── runtime ───────────────────────────────────────────────────────
    if (command === 'runtime') {
        let up = process.uptime();
        const d = Math.floor(up / 86400); up %= 86400;
        const h = Math.floor(up / 3600); up %= 3600;
        const min = Math.floor(up / 60);
        const sec = Math.floor(up % 60);
        const pad = n => String(n).padStart(2, '0');
        return reply(S('⏱️ Runtime', [
            `*Uptime:* ${d}d ${pad(h)}h ${pad(min)}m ${pad(sec)}s`,
            `*RAM:* ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`,
            `*Platform:* ${os.platform()} (${os.arch()})`,
        ]));
    }

    // ── speed ─────────────────────────────────────────────────────────
    if (command === 'speed') {
        const start = Date.now();
        await conn.sendPresenceUpdate('composing', m.chat);
        const end = Date.now();
        return reply(S('⚡ Speed Test', [
            `*Ping:* ${end - start}ms`,
            `*Status:* ${end - start < 200 ? '🟢 Excellent' : end - start < 500 ? '🟡 Good' : '🔴 Slow'}`,
        ]));
    }

    // ── savestatus ────────────────────────────────────────────────────
    if (command === 'savestatus') {
        if (!quoted) return reply(S('💾 Save Status', [
            `*Usage:* Reply to a WhatsApp status with ${prefix}savestatus`,
            `*Supports:* Images, Videos, Text statuses`,
        ]));
        try {
            const media = await quoted.download();
            if (/image/.test(mime)) {
                await conn.sendMessage(sender, { image: media, caption: `╭══〘 *💾 SAVED STATUS* 〙═⊷\n┃❍ Saved from ${quoted?.sender?.split('@')[0] || 'contact'}\n╰══════════════════` }, { quoted: m });
            } else if (/video/.test(mime)) {
                await conn.sendMessage(sender, { video: media, caption: `╭══〘 *💾 SAVED STATUS* 〙═⊷\n┃❍ Saved from ${quoted?.sender?.split('@')[0] || 'contact'}\n╰══════════════════` }, { quoted: m });
            } else {
                await conn.sendMessage(sender, { text: `╭══〘 *💾 SAVED STATUS* 〙═⊷\n┃❍ *Content:* ${quoted?.text || m.quoted?.text || 'Status text'}\n╰══════════════════` });
            }
            return reply('✅ Status saved to your DM!');
        } catch (e) {
            return reply(S('⚠️ Save Failed', [`*Reason:* ${e.message}`]));
        }
    }
};

eagleplug.help = ['savestatus'];
eagleplug.tags = ['main'];
eagleplug.command = ['test', 'info', 'sc', 'script', 'runtime', 'speed', 'savestatus'];
module.exports = eagleplug;
