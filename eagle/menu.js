const os = require('os');

const sections_data = {
    'menu_main': {
        short: 'main', emoji: '🐦‍🔥', title: '𝐌𝐀𝐈𝐍 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['menu', 'ping', 'ping2', 'uptime', 'up', 'alive', 'botinfo', 'botstatus', 'bot', 'listplugin', 'listplugins', 'repo', 'retrieve', 'vv', 'update', 'redeploy', 'request', 's', 'runtime', 'speed', 'test', 'info', 'sc', 'script', 'savestatus']
    },
    'menu_owner': {
        short: 'owner', emoji: '👑', title: '𝐎𝐖𝐍𝐄𝐑/𝐂𝐓𝐑𝐋 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['public', 'private', 'addaccess', 'delaccess', 'autoreact', 'block', 'unblock', 'autotyping', 'autotype', 'autorecord', 'autorecording', 'autobio', 'autoread', 'anticall', 'setprefix', 'changeprefix', 'myprefix', 'prefixlist', 'autostatusview', 'onlygc', 'onlypc', 'onlygroup', 'unavailable', 'self', 'setdp', 'dp', 'setpp', 'setpfp', 'setprofile', 'getdp', 'pfp', 'listgc', 'listpc', 'rename', 'ban', 'unban', 'buglog', 'clearbuglog', 'settag', 'setcallprivacy', 'owner', 'xowner', 'devoloper', 'contact', 'suggest', 'report', 'bugreport', '>', '$']
    },
    'menu_group': {
        short: 'group', emoji: '👥', title: '𝐆𝐑𝐎𝐔𝐏 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['add', 'remove', 'kick', 'promote', 'demote', 'dismiss', 'revoke', 'approve', 'reject', 'antilinkgc', 'antilink', 'tagall', 'tag', 'mentionall', 'totag', 'pingtag', 'tagadmins', 'tagadmin', 'mentionadmins', 'hidetag', 'htag', 'close', 'open', 'lockgroup', 'unlockgroup', 'kickall', 'linkgc', 'link', 'getlink', 'invitelink', 'resetlink', 'invite', 'setppgc', 'setppgroup', 'setgcprofile', 'gcicon', 'seticon', 'removeicon', 'setdesc', 'groupdesc', 'gcbio', 'desc', 'setname', 'setgcname', 'setsubject', 'tagme', 'warn', 'warning', 'unwarn', 'unwarning', 'welcome', 'goodbye', 'pin', 'silent', 'h', 'chatbot', 'creategroup', 'newgroup', 'gcreate', 'gtext', 'grouptext', 'gimage', 'groupimage', 'gvideo', 'groupvideo', 'gaudio', 'groupaudio', 'gcast', 'groupcast', 'remind', 'reminder', 'remin', 'remindme', 'setreminder', 'take', 'disp-1', 'disp-7', 'disp-90', 'disp-off', 'addreply', 'delreply', 'listreplies', 'clearreplies', 'gsettings', 'groupdash', 'listschedules', 'setdaily', 'schedulepost', 'setbirthday', 'birthday', 'checkbirthday', 'upcomingbirthdays', 'bdays', 'confess', 'confessbox', 'savenote', 'getnote', 'note', 'deletenote', 'delnote', 'listnotes', 'notes', 'badwords', 'badword', 'addword', 'removeword', 'rmword', 'listwords', 'clearwords', 'gcstats', 'groupstats', 'gstats', 'poll', 'pollresults', 'endpoll', 'antispam', 'listadmins', 'admins', 'groupadmins', 'adminlist', 'slowmode', 'slowchat', 'msgcooldown', 'rules', 'grouprules', 'setrules', 'addrule', 'delrule', 'clearrules', 'warnlimit', 'warnlist', 'warnings', 'clearwarns', 'antimedia', 'antiforward', 'antisticker', 'antiimg', 'antiimage', 'antivideo', 'antiaudio', 'antidoc', 'nokick', 'protect', 'removenokick', 'unprotect', 'clearnokick', 'nokicklist', 'autoaccept', 'autoapprove', 'memberlimit', 'grouplimit', 'maxmembers', 'antiraid', 'raidprotect', 'groupbackup', 'backupgc', 'memberslist', 'exportmembers', 'muteuser', 'silenceuser', 'unmuteuser', 'mutelist']
    },
    'menu_media': {
        short: 'media', emoji: '🏓', title: '𝐌𝐄𝐃𝐈𝐀 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['play', 'playdoc', 'dlsong', 'song', 'mp3', 'ytsong', 'ytmp3', 'mp4', 'ytmp4', 'ytvid', 'yts', 'ytsearch', 'tt', 'tiktok', 'tiktokdl', 'ttaudio', 'tiktokmp3', 'tiktoksearch', 'tiktoktrend', 'tttrend', 'tiktoktrending', 'ttrend', 'igdl', 'fb', 'facebook', 'fbdl', 'ig', 'instagram', 'fbig', 'twitterdl', 'twitter', 'xdl', 'pinterestdl', 'pinterest', 'spotify', 'spotifydl', 'spotifysearch', 'lyrics', 'shazam', 'detectsong', 'identify', 'mediafire', 'mfdl', 'mf', 'wallpaper', 'wp', 'tgsticker', 'tgs', 'sticker', 's', 'vv', 'video']
    },
    'menu_ai': {
        short: 'ai', emoji: '🤖', title: '𝐀𝐈 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['ai', 'gpt', 'zynex', 'chatgpt', 'gemini', 'gemma', 'copilot', 'flux', 'aiimage', 'imagine', 'genimage', 'wormgpt', 'darkgpt', 'uncensored', 'veniceai', 'worm', 'meta', 'indo-ai', 'islamai', 'quranai', 'muslimgpt', 'clearai', 'yt-monetize', 'ytmonetize', 'ytcheck', 'ai-detect', 'aidetect', 'detectai', 'nsfwcheck', 'nsfw-check', 'checker']
    },
    'menu_tool': {
        short: 'tool', emoji: '⚡', title: '𝐆𝐄𝐓/𝐓𝐎𝐎𝐋 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['translate', 'tr', 'trt', 'setlang', 'swntoen', 'swtoen', 'stoeng', 'entosw', 'engtos', 'kiswahili', 'english', 'google', 'gsearch', 'gethtml', 'getpp', 'getplugin', 'getp', 'gp', 'getplugins', 'save', 'gitclone', 'weather', 'shorturl', 'short', 'enc', 'encrypt', 'idch', 'cekidch', 'dev', 'removebg', 'rmbg', 'canvas', 'qrcode', 'readqr', 'qr', 'carbon', 'countrycode', 'country', 'callingcode', 'dialcode', 'countryinfo', 'tourl', 'mediaurl', 'upload', 'calc', 'calculate', 'math', 'iplookup', 'geoip', 'mylocation', 'myip', 'serverip', 'dns', 'dnslookup', 'nslookup', 'portscan', 'portcheck', 'netping', 'netmenu', 'networkmenu', 'httpping', 'tts', 'speak', 'texttospeech', 'python', 'py', 'js', 'javascript', 'c++', 'cpp', 'compile-c', 'currency', 'exchange', 'setdaily', 'dailyschedule', 'schedulepost', 'grammarcheck', 'password', 'passgen', 'genpass', 'morse', 'morseencode', 'unmorse', 'morsedecode', 'binary', 'unbinary', 'bin2text', 'text2bin', 'hex', 'unhex', 'convert', 'unitconvert', 'fakeinfo', 'fakeid', 'randomuser', 'genuser', 'color', 'colour', 'colorinfo', 'age', 'agecalc', 'howold', 'myage', 'countdown', 'daysuntil', 'daysto', 'define', 'dict', 'meaning', 'dictionary', 'numfact', 'numberfact', 'nfact', 'worldclock', 'wtime', 'timezone', 'clocktime', 'wotd', 'wordofday', 'wordoftheday', 'ss', 'screenshot', 'webshot', 'ocr', 'readtext', 'imgtext', 'scantext', 'wiki', 'wikipedia', 'wikisearch']
    },
    'menu_ephoto': {
        short: 'photo', emoji: '🩸', title: '𝐏𝐇𝐎𝐓𝐎/𝐈𝐌𝐀𝐆𝐄 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['glithtext', 'lighteffects', 'writetext', 'advancedglow', 'typographytext', 'pixelglitch', 'neonglitch', 'flagtext', 'flag3dtext', 'deletingtext', 'blackpinkstyle', 'glowingtex', 'underwater', 'logomaker', 'cartoonstyle', 'papercutstyle', 'watercolortext', 'effectclouds', 'blackpinklogo', 'gradienttext', 'luxurygold', 'sandsummer', 'multicoloredneon', 'galaxywallpaper', '1917style', 'galaxystyle', 'royaltext', 'freecreate', 'remini', 'upscale', 'enhance', 'hd', 'cartoon', 'toanime', 'tosketch', 'tooil', 'towatercolor', 'toneon', 'topixar', 'toghibli', 'tovintage', 'tocyberpunk', 'tocomic', 'tofantasy', 'topixel', 'imageedit', 'editimg', 'imgedit']
    },
    'menu_fun': {
        short: 'fun', emoji: '🤠', title: '𝐅𝐔𝐍 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['truth', 'dare', 'joke', 'jokes', 'meme', 'memes', 'memegen', 'memelist', 'memetemplates', 'caption', 'quote', 'quotes', 'fact', 'randomfact', '8ball', 'wyr', 'wouldyourather', 'compliment', 'advice', 'catfact', 'pickupline', 'ship', 'match', 'cry', 'kill', 'happy', 'hug', 'lick', 'pat', 'bite', 'kiss', 'bully', 'bonk', 'poke', 'slap', 'punch', 'wink', 'dance', 'cuddle', 'cringe', 'blush', 'smile', 'shinobu', 'handhold', 'highfive', 'wave', 'nom', 'feed', 'meow', 'woof', 'lizard', 'spank', 'tickle', 'fox_girl', 'avatar', 'goose', 'gecg', 'horoscope', 'zodiac', 'star', 'today', 'onthisday', 'history', 'rap', 'rapbattle', 'battle', 'roast', 'wanted', 'wantedposter', 'twist', 'tonguetwister', 'tonguetwist', '221', 'twotruths', 'ttal', 'twotruths1lie', 'dadjoke', 'dj', 'papaduke', 'lifehack', 'lhack', 'hack', 'protip', 'fancy', 'fancytext', 'fancymenu', 'bold', 'italic', 'bolditalic', 'double', 'script', 'fraktur', 'mono', 'smallcaps', 'circle', 'loveletters', 'loveletter', 'lovemsg', 'lovemenu', 'thanks', 'thanksgiving', 'thanxgiving', 'thankyou', 'thanksmenu']
    },
    'menu_football': {
        short: 'foot', emoji: '⚽', title: '𝐅𝐎𝐎𝐓𝐁𝐀𝐋𝐋 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['epl', 'epl-table', 'laliga', 'pd-table', 'serie-a', 'sa-table', 'ligue-1', 'lg-1', 'bundesliga', 'bl-table', 'fixtures', 'matches']
    },
    'menu_converter': {
        short: 'conv', emoji: '🔄', title: '𝐂𝐎𝐍𝐕𝐄𝐑𝐓𝐄𝐑 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['sticker', 's', 'stickertoimg', 'stoi', 'stickcmd', 'stickercmd', 'sc', 'stickadd', 'stickdel', 'sticklist', 'liststickers', 'toimg', 'tovideo', 'tovid', 'toaudio', 'toaud', 'todoc', 'todocument', 'tovoice', 'tovn', 'toptt', 'tomp3', 'tozip', 'urlconvert', 'steal']
    },
    'menu_game': {
        short: 'game', emoji: '🎮', title: '𝐆𝐀𝐌𝐄 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['roll', 'dice', '8ball', 'trivia', 'quiz', 'ttt', 'tttai', 'tttj', 'tttb', 'ttte', 'wcg', 'wcgai', 'wcgb', 'wcgj', 'wcge', 'wcgs', 'rps', 'rockpaperscissors', 'riddle', 'riddleanswer', 'ra', 'numguess', 'guess', 'stopgame', 'scramble', 'guessword', 'stopscramble', 'poll', 'pollresults', 'endpoll', 'lovecalc', 'lovecheck', 'lc', 'randomcountry', 'rcountry', 'randcountry', 'countryguess']
    },
    'menu_crypto': {
        short: 'crypto', emoji: '💰', title: '𝐂𝐑𝐘𝐏𝐓𝐎 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['crypto', 'crypto-price', 'cryptoprice', 'price', 'top-crypto', 'topcrypto', 'crypto-convert', 'cryptoconvert', 'cconvert', 'crypto-news', 'cryptonews', 'crypto-index', 'cryptoindex']
    },
    'menu_religion': {
        short: 'religion', emoji: '📖', title: '𝐑𝐄𝐋𝐈𝐆𝐈𝐎𝐍 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['bible', 'verse', 'findverse', 'bsearch', 'searchbible', 'biblesearch', 'bverse', 'hymnal', 'sdahymn', 'hymnbook', 'hymn', 'adventisthymn', 'quran', 'muslim', 'surah', 'alquran', 'quranread', 'ayah', 'mp3quran', 'audiosurah']
    },
    'menu_anime': {
        short: 'anime', emoji: '🎌', title: '𝐀𝐍𝐈𝐌𝐄 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['animenews', 'animesearch', 'animefind', 'animefinder']
    },
    'menu_education': {
        short: 'edu', emoji: '📚', title: '𝐄𝐃𝐔𝐂𝐀𝐓𝐈𝐎𝐍 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['fruit', 'randompoem', 'grammarcheck', 'chemistry', 'booksearch', 'kcse']
    },
    'menu_movies': {
        short: 'movies', emoji: '🎬', title: '𝐌𝐎𝐕𝐈𝐄𝐒 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
        commands: ['moviesearch', 'movieinfo', 'moviemax', 'movie', 'movietrend', 'movietrending', 'actorsearch', 'movietrailer', 'dramabox', 'dramaboxsearch']
    },
    'menu_newske': {
        short: 'newske', emoji: '🗞️', title: '𝐊𝐄𝐍𝐘𝐀 𝐍𝐄𝐖𝐒',
        commands: ['citizennews', 'ntvnews', 'kbcnews', 'technews', 'kenyans', 'kenyansearch', 'sportnews']
    },
    'menu_random': {
        short: 'random', emoji: '🎲', title: '𝐑𝐀𝐍𝐃𝐎𝐌 𝐂𝐎𝐍𝐓𝐄𝐍𝐓',
        commands: ['randomvideo', 'ncsmusic', 'inspirobot', 'randomfact', 'randompoem']
    },
    'menu_search2': {
        short: 'search', emoji: '🔍', title: '𝐒𝐄𝐀𝐑𝐂𝐇 𝐓𝐎𝐎𝐋𝐒',
        commands: ['imgsearch', 'bingsearch', 'bravesearch', 'tgsearch', 'wagroupsearch', 'apksearch', 'ttstory', 'ttuserpost', 'instauser', 'tweetssearch', 'tweetposts', 'stickerpack', 'tgstickerpack']
    },
    'menu_economy': {
        short: 'eco', emoji: '💰', title: '𝐄𝐂𝐎𝐍𝐎𝐌𝐘 & 𝐋𝐄𝐕𝐄𝐋𝐒',
        commands: ['balance', 'bal', 'coins', 'wallet', 'daily', 'give', 'transfer', 'leaderboard', 'lb', 'richlist', 'top', 'rank', 'level', 'xp', 'profile']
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

function countCommands() {
    const all = new Set();
    for (const sec of Object.values(sections_data)) {
        for (const cmd of sec.commands) all.add(cmd);
    }
    return all.size;
}

let eagleplug = async (m, { conn, replymenu, prefix, command, botNumber, trashpic }) => {
    const sectionKey = sections_data[command] ? command : shortAliasMap[command] || null;
    const botName    = global.botname   || '𝘇𝘆𝗻𝗲𝘅-𝗺𝗱';
    const ownerName  = global.ownername || '𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘';
    const ownerNumber = (botNumber || '').split('@')[0].split(':')[0];
    const botVersion  = global.botversion || '2.0.0';

    const sendMenu = (text) => conn.sendMessage(m.chat, {
        image: trashpic,
        caption: text,
        contextInfo: {
            externalAdReply: {
                title: botName,
                body: ownerName,
                sourceUrl: 'https://t.me/Eagle1591',
                mediaType: 1,
                renderLargerThumbnail: false,
                showAdAttribution: false,
            },
            forwardingScore: 9,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
                newsletterJid: '120363425383414251@newsletter',
                newsletterName: '𝗭𝗬𝗡𝗘𝗫-𝗠𝗗',
            }
        }
    }, { quoted: m });

    if (sectionKey) {
        const sec  = sections_data[sectionKey];
        const cmds = sec.commands.map(c => `┃ ❐➻ ${prefix}${c}`).join('\n');
        return sendMenu(
`┏━━◆ ${sec.emoji} *${sec.title}* ◆━━┓
${cmds}
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛`);
    }

    const mode       = (global.typebot || (global.public ? 'Public' : 'Private')).toUpperCase();
    const categories = sectionKeys.map(key => `│ ❐➻ ${sections_data[key].emoji} ${prefix}${toBold(sections_data[key].short)}`).join('\n');

    return sendMenu(
`┏━━◆ *${botName} - 𝐌𝐀𝐈𝐍 𝐌𝐄𝐍𝐔* ◆━━┓
┃ ❐➻ ʙᴏᴛ ɴᴀᴍᴇ 「 *${botName}* 」
┃ ❐➻ ᴠᴇʀsɪᴏɴ : ${botVersion}
┃ ❐➻ ᴏᴡɴᴇʀ : ${ownerName}
┃ ❐➻ ᴄᴏɴᴛᴀᴄᴛ : +${ownerNumber}
┃ ❐➻ ᴍᴏᴅᴇ : ${mode}
┃ ❐➻ ʀᴜɴᴛɪᴍᴇ : ${getUptime()}
┃ ❐➻ ᴘʀᴇғɪx : 「 *${prefix}* 」
┃ ❐➻ ᴘʟᴀᴛғᴏʀᴍ : ${os.platform()}
┃ ❐➻ ᴄᴏᴍᴍᴀɴᴅs : ${countCommands()} total
┃ 🕒 ${getNairobiDateTime()}
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛

┏━━◆ *𝐌𝐄𝐍𝐔 𝐂𝐀𝐓𝐄𝐆𝐎𝐑𝐈𝐄𝐒* ◆━━┓
${categories}
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛

❒ *${botName}* | 𝗢𝘄𝗻𝗲𝗿: *${ownerName}*`);
};

eagleplug.help = ['menu'];
eagleplug.tags = ['menu'];
eagleplug.command = ['menu', ...sectionKeys, ...Object.keys(shortAliasMap)];
module.exports = eagleplug;
