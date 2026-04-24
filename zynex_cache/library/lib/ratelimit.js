const cooldowns = new Map();

const LIMITS = {
    ai:      8000,
    media:   12000,
    sticker: 5000,
    default: 3000
};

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

module.exports = { isRateLimited, getCategoryLimit };
