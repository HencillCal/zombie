const { runtime } = require('../library/lib/function');
const fs = require('fs');
const path = require('path');

let eagleplug = async (m, { conn, prefix }) => {
    const botName  = global.botname  || '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃';
    const ownerName = global.ownername || 'Lord Eagle';
    const pushname  = m.pushName || 'User';
    const uptime    = runtime(process.uptime());

    const thumbnail = 'https://files.catbox.moe/xwugjv.jpg';

    const localAudio = path.resolve('./Media/alive.mp3');
    const audioSource = fs.existsSync(localAudio)
        ? { url: localAudio }
        : { url: 'https://files.catbox.moe/xwugjv.jpg' }; // fallback — replace with a hosted mp3 if needed

    await conn.sendMessage(m.chat, {
        audio: audioSource,
        mimetype: 'audio/mp4',
        ptt: true,
        waveform: [100, 0, 100, 0, 100, 0, 100],
        fileName: botName,
        contextInfo: {
            mentionedJid: [m.sender],
            externalAdReply: {
                title: `𝗛𝗶 ${pushname}👋, 𝗜 𝗮𝗺 𝗔𝗹𝗶𝘃𝗲 𝗮𝗹𝗹 𝘁𝗵𝗲 𝘁𝗶𝗺𝗲😂`,
                body: botName,
                thumbnailUrl: thumbnail,
                sourceUrl: '',
                mediaType: 1,
                renderLargerThumbnail: true,
            }
        }
    }, { quoted: m });

    // Follow-up status message
    await conn.sendMessage(m.chat, {
        text:
            `╭══〘 *${botName}* 〙═⊷\n` +
            `┃❍ *Status:* 🟢 Online & Active\n` +
            `┃❍ *Uptime:* ${uptime}\n` +
            `┃❍ *Owner:* ${ownerName}\n` +
            `┃❍ *Plugins:* ${Object.keys(global.plugins || {}).length || '170'}+\n` +
            `┃❍ *Prefix:* [ ${(global.xprefix || ['p']).join(' | ')} ]\n` +
            `╰══════════════════⊷\n` +
            `> 𝗕𝘆 𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘`,
        contextInfo: {
            externalAdReply: {
                title: `${botName} IS ALIVE`,
                body: `Developed by ${ownerName}`,
                thumbnailUrl: thumbnail,
                sourceUrl: '',
                mediaType: 1,
                renderLargerThumbnail: false,
            }
        }
    }, { quoted: m });
};

eagleplug.command = ['alive', 'test'];
eagleplug.tags = ['main'];
eagleplug.help = ['alive'];

module.exports = eagleplug;
