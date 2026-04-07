const os = require('os');
const fs = require('fs');
const path = require('path');

const sections_data = {
    'menu_main': {
        short: 'main', emoji: '🐦‍🔥', title: '𝐌𝐀𝐈𝐍 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['menu', 'ping', 'ping2', 'alive', 'botinfo', 'repo', 'retrieve', 'vv']
    },
    'menu_owner': {
        short: 'owner', emoji: '👑', title: '𝐎𝐖𝐍𝐄𝐑 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['public', 'self', 'autotyping', 'autoreact', 'block', 'addaccess', 'delaccess', 'setprefix']
    },
    'menu_group': {
        short: 'group', emoji: '👥', title: '𝐆𝐑𝐎𝐔𝐏 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['tagall', 'hidetag', 'setdesc', 'setppgc', 'close', 'open', 'linkgc', 'add', 'kick', 'promote', 'revoke', 'approve', 'reject', 'welcome', 'pin']
    },
    'menu_media': {
        short: 'media', emoji: '🏓', title: '𝐌𝐄𝐃𝐈𝐀 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['play', 'song', 'ytmp4', 'ytmp3', 'tt', 'tiktok', 'twitterdl', 'pinterestdl', 'spotify', 'sticker', 's']
    },
    'menu_ai': {
        short: 'ai', emoji: '🤖', title: '𝐀𝐈 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['ai', 'gpt', 'zynex', 'chatgpt', 'gemini', 'copilot', 'flux', 'aiimage', 'wormgpt', 'darkgpt']
    },
    'menu_tool': {
        short: 'tool', emoji: '⚡', title: '𝐓𝐎𝐎𝐋 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['translate', 'tr', 'gethtml', 'getpp', 'enc', 'dev', 'google', 'gsearch', 'removebg']
    },
    'menu_utility': {
        short: 'util', emoji: '🔧', title: '𝐔𝐓𝐈𝐋𝐈𝐓𝐘 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['translate', 'tr', 'calc', 'quote', 'quotes']
    },
    'menu_football': {
        short: 'foot', emoji: '⚽', title: '𝐅𝐎𝐎𝐓𝐁𝐀𝐋𝐋 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['epl', 'laliga', 'bundesliga', 'serie-a', 'ligue-1']
    },
    'menu_ephoto': {
        short: 'photo', emoji: '🩸', title: '𝐄𝐏𝐇𝐎𝐓𝐎 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['glithtext', 'lighteffects', 'writetext', 'advancedglow', 'neonglitch', 'logomaker', 'gradienttext', 'luxurygold', 'freecreate']
    },
    'menu_fun': {
        short: 'fun', emoji: '🤠', title: '𝐅𝐔𝐍 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['truth', 'dare', 'joke', 'meme', 'quote', 'fact', 'compliment', 'pickupline', '8ball', 'ship', 'kill', 'hug', 'slap', 'cry', 'dance']
    },
    'menu_converter': {
        short: 'conv', emoji: '🔄', title: '𝐂𝐎𝐍𝐕𝐄𝐑𝐓𝐄𝐑 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['sticker', 's', 'toimg', 'tovideo', 'toaudio', 'todoc', 'tovoice', 'tomp3']
    },
    'menu_game': {
        short: 'game', emoji: '🎮', title: '𝐆𝐀𝐌𝐄 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['roll', 'dice', '8ball', 'trivia', 'quiz']
    }
};

const sectionKeys = Object.keys(sections_data);
const shortAliasMap = {};
for (const [key, sec] of Object.entries(sections_data)) {
    shortAliasMap[sec.short] = key;
}

function toBold(str) {
    const map = {
        a:'𝗮',b:'𝗯',c:'𝗰',d:'𝗱',e:'𝗲',f:'𝗳',g:'𝗴',h:'𝗵',i:'𝗶',j:'𝗷',
        k:'𝗸',l:'𝗹',m:'𝗺',n:'𝗻',o:'𝗼',p:'𝗽',q:'𝗾',r:'𝗿',s:'𝘀',t:'𝘁',
        u:'𝘂',v:'𝘃',w:'𝘄',x:'𝘅',y:'𝘆',z:'𝘇',
        A:'𝗔',B:'𝗕',C:'𝗖',D:'𝗗',E:'𝗘',F:'𝗙',G:'𝗚',H:'𝗛',I:'𝗜',J:'𝗝',
        K:'𝗞',L:'𝗟',M:'𝗠',N:'𝗡',O:'𝗢',P:'𝗣',Q:'𝗤',R:'𝗥',S:'𝗦',T:'𝗧',
        U:'𝗨',V:'𝗩',W:'𝗪',X:'𝗫',Y:'𝗬',Z:'𝗭',
    };
    return str.split('').map(c => map[c] || c).join('');
}

function getUptime() {
    let s = Math.floor(process.uptime());
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    if (d > 0) return `${d}d ${h}h ${m}m ${s}s`;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    return `${m}m ${s}s`;
}

function getGreeting() {
    const hour = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Nairobi' })).getHours();
    if (hour >= 5 && hour < 12) return { emoji: '🌅' };
    if (hour >= 12 && hour < 17) return { emoji: '☀️' };
    if (hour >= 17 && hour < 21) return { emoji: '🌇' };
    return { emoji: '🌙' };
}

function getNairobiDateTime() {
    const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const local = new Date(new Date().toLocaleString('en-US', { timeZone: 'Africa/Nairobi' }));
    return `${days[local.getDay()]}, ${months[local.getMonth()]} ${local.getDate()}, ${local.getFullYear()} | ${new Date().toLocaleTimeString('en-KE', { timeZone: 'Africa/Nairobi', hour: '2-digit', minute: '2-digit', hour12: true })} EAT`;
}

function countPlugins() {
    try { return fs.readdirSync(path.resolve('./eagle')).filter(f => f.endsWith('.js')).length; } catch (_) { return 0; }
}

let eagleplug = async (m, { conn, reply, prefix, command, botNumber }) => {
    const sectionKey = sections_data[command] ? command : shortAliasMap[command] || null;
    const botName = global.botname || '𝘇𝘆𝗻𝗲𝘅-𝗺𝗱';
    const ownerName = global.ownername || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘';
    const ownerNumber = (botNumber || '').split('@')[0].split(':')[0];
    const botVersion = global.botversion || '2.0.0';

    if (sectionKey) {
        const sec = sections_data[sectionKey];
        const cmds = sec.commands.map(c => `┃ ❐➻ ${prefix}${c}`).join('\n');
        return reply(`┏━━◆ ${sec.emoji} *${sec.title}* ◆━━┓\n${cmds}\n┗━━━━━━━━━━━━━━━━━━━━━━━━━┛\n> _${botName} — ${ownerName}_`);
    }

    const { emoji: greetEmoji } = getGreeting();
    const userName = m.pushName || 'User';
    const mode = (global.typebot || (global.public ? 'Public' : 'Private')).toUpperCase();
    const categories = sectionKeys.map(key => `│ ❐➻ ${sections_data[key].emoji} ${prefix}${toBold(sections_data[key].short)}`).join('\n');

    return reply(
`┏━━◆ *${botName} - 𝐌𝐀𝐈𝐍 𝐌𝐄𝐍𝐔* ◆━━┓
┃ ❐➻ ʜɪ *${userName}* ${greetEmoji}
┃ ❐➻ ʙᴏᴛ ɴᴀᴍᴇ 「 *${botName}* 」
┃ ❐➻ ᴠᴇʀsɪᴏɴ : ${botVersion}
┃ ❐➻ ᴏᴡɴᴇʀ : ${ownerName}
┃ ❐➻ ᴄᴏɴᴛᴀᴄᴛ : +${ownerNumber}
┃ ❐➻ ᴍᴏᴅᴇ : ${mode}
┃ ❐➻ ʀᴜɴᴛɪᴍᴇ : ${getUptime()}
┃ ❐➻ ᴘʀᴇғɪx : 「 *${prefix}* 」
┃ ❐➻ ᴘʟᴀᴛғᴏʀᴍ : ${os.platform()}
┃ ❐➻ ᴄᴏᴍᴍᴀɴᴅs : ${countPlugins()} total
┃ 🕒 ${getNairobiDateTime()}
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛

┏━━◆ *𝐌𝐄𝐍𝐔 𝐂𝐀𝐓𝐄𝐆𝐎𝐑𝐈𝐄𝐒* ◆━━┓
${categories}
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛
> 🌐 _t.me/Eagle1591_
> _${botName} — ${ownerName}_`);
};

eagleplug.help = ['menu'];
eagleplug.tags = ['menu'];
eagleplug.command = ['menu', ...sectionKeys, ...Object.keys(shortAliasMap)];
module.exports = eagleplug;
