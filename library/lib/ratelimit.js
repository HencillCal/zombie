const cooldowns = new Map();
const floodTracker = new Map(); // Item 5: tracks rapid message counts per user

const LIMITS = {
    ai:      8000,
    media:   12000,
    sticker: 5000,
    default: 3000
};

// Item 5: Block users who send more than 10 commands in 10 seconds
const FLOOD_LIMIT = 10;
const FLOOD_WINDOW = 10000; // 10 seconds
const FLOOD_BLOCK_DURATION = 30000; // block for 30 seconds

const AI_CMDS = new Set([
    'ai','gpt','chatgpt','zynex','gemini','gemma','copilot','flux','aiimage','imagine',
    'genimage','wormgpt','darkgpt','uncensored','veniceai','worm','meta','islamai',
    'quranai','muslimgpt','clearai','ytmonetize','aidetect','nsfwcheck','checker',
    'indo-ai','clearhistory'
]);

const MEDIA_CMDS = new Set([
    'play','playdoc','song','mp3','ytsong','ytmp3','mp4','ytmp4','ytvid','yts','ytsearch',
    'tt','tiktok','tiktokdl','ttaudio','tiktokmp3','tiktoksearch','tiktoktrend','tttrend',
    'igdl','fb','facebook','fbdl','ig','instagram','fbig','twitterdl','twitter','xdl',
    'pinterestdl','pinterest','spotify','spotifydl','spotifysearch','lyrics','shazam',
    'detectsong','identify','mediafire','mfdl','mf','wallpaper','wp','video',
    'moviesearch','movietrailer','dramaboxsearch','randomvideo','ncsmusic'
]);

const STICKER_CMDS = new Set(['s','sticker','tgsticker','tgs','steal','take']);

function getCategoryLimit(command) {
    if (AI_CMDS.has(command))      return LIMITS.ai;
    if (MEDIA_CMDS.has(command))   return LIMITS.media;
    if (STICKER_CMDS.has(command)) return LIMITS.sticker;
    return LIMITS.default;
}

function isRateLimited(sender, command, overrideMs = null, isPremium = false) {
    const base = overrideMs || getCategoryLimit(command);
    const limitMs = isPremium ? Math.floor(base / 2) : base;
    const key = `${sender}:${command}`;
    const now = Date.now();
    if (cooldowns.has(key)) {
        const last = cooldowns.get(key);
        if (now - last < limitMs) {
            return Math.ceil((limitMs - (now - last)) / 1000);
        }
    }
    cooldowns.set(key, now);
    return false;
}

// Item 5: Global flood guard — returns seconds remaining if user is flooding
function isFlooding(sender) {
    const now = Date.now();
    let record = floodTracker.get(sender);

    if (!record) {
        record = { count: 1, window_start: now, blocked_until: 0 };
        floodTracker.set(sender, record);
        return false;
    }

    // Still in block period
    if (record.blocked_until > now) {
        return Math.ceil((record.blocked_until - now) / 1000);
    }

    // Reset window if it has expired
    if (now - record.window_start > FLOOD_WINDOW) {
        record.count = 1;
        record.window_start = now;
        return false;
    }

    record.count++;

    // Over the limit — start a block
    if (record.count > FLOOD_LIMIT) {
        record.blocked_until = now + FLOOD_BLOCK_DURATION;
        return Math.ceil(FLOOD_BLOCK_DURATION / 1000);
    }

    return false;
}

module.exports = { isRateLimited, getCategoryLimit, isFlooding };
