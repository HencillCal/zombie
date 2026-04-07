const { S } = require('../library/lib/style');

const FONTS = {
    bold: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'.split('').reduce((o, c, i) => {
        const bold = '𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵';
        o[c] = bold[i]; return o;
    }, {}),
    italic: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('').reduce((o, c, i) => {
        const it = '𝘈𝘉𝘊𝘋𝘌𝘍𝘎𝘏𝘐𝘑𝘒𝘓𝘔𝘕𝘖𝘗𝘘𝘙𝘚𝘛𝘜𝘝𝘞𝘟𝘠𝘡𝘢𝘣𝘤𝘥𝘦𝘧𝘨𝘩𝘪𝘫𝘬𝘭𝘮𝘯𝘰𝘱𝘲𝘳𝘴𝘵𝘶𝘷𝘸𝘹𝘺𝘻';
        o[c] = it[i]; return o;
    }, {}),
    bubble: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('').reduce((o, c, i) => {
        const bub = 'ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ';
        o[c] = bub[i]; return o;
    }, {}),
    square: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('').reduce((o, c, i) => {
        const sq = '🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉🄰🄱🄲🄳🄴🄵🄶🄷🄸🄹🄺🄻🄼🄽🄾🄿🅀🅁🅂🅃🅄🅅🅆🅇🅈🅉';
        o[c] = sq[i]; return o;
    }, {}),
};

const FANCY_STYLES = [
    { name: 'Bold Serif', convert: t => [...t].map(c => { const d = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; const b = '𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳'; const i = d.indexOf(c); return i >= 0 ? b[i] : c; }).join('') },
    { name: 'Italic Serif', convert: t => [...t].map(c => { const d = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; const b = '𝐴𝐵𝐶𝐷𝐸𝐹𝐺𝐻𝐼𝐽𝐾𝐿𝑀𝑁𝑂𝑃𝑄𝑅𝑆𝑇𝑈𝑉𝑊𝑋𝑌𝑍𝑎𝑏𝑐𝑑𝑒𝑓𝑔ℎ𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧'; const i = d.indexOf(c); return i >= 0 ? b[i] : c; }).join('') },
    { name: 'Double-Struck', convert: t => [...t].map(c => { const d = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; const b = '𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫'; const i = d.indexOf(c); return i >= 0 ? b[i] : c; }).join('') },
    { name: 'Script', convert: t => [...t].map(c => { const d = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; const b = '𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵𝒶𝒷𝒸𝒹ℯ𝒻ℊ𝒽𝒾𝒿𝓀𝓁𝓂𝓃ℴ𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏'; const i = d.indexOf(c); return i >= 0 ? b[i] : c; }).join('') },
    { name: 'Gothic', convert: t => [...t].map(c => { const d = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; const b = '𝔄𝔅ℭ𝔇𝔈𝔉𝔊ℌℑ𝔍𝔎𝔏𝔐𝔑𝔒𝔓𝔔ℜ𝔖𝔗𝔘𝔙𝔚𝔛𝔜ℨ𝔞𝔟𝔠𝔡𝔢𝔣𝔤𝔥𝔦𝔧𝔨𝔩𝔪𝔫𝔬𝔭𝔮𝔯𝔰𝔱𝔲𝔳𝔴𝔵𝔶𝔷'; const i = d.indexOf(c); return i >= 0 ? b[i] : c; }).join('') },
    { name: 'Bubble', convert: t => [...t].map(c => { const d = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; const b = 'ⒶⒷⒸⒹⒺⒻⒼⒽⒾⒿⓀⓁⓂⓃⓄⓅⓆⓇⓈⓉⓊⓋⓌⓍⓎⓏⓐⓑⓒⓓⓔⓕⓖⓗⓘⓙⓚⓛⓜⓝⓞⓟⓠⓡⓢⓣⓤⓥⓦⓧⓨⓩ'; const i = d.indexOf(c); return i >= 0 ? b[i] : c; }).join('') },
    { name: 'Upside-Down', convert: t => [...t].split('').reverse().map(c => ({ a: 'ɐ', b: 'q', c: 'ɔ', d: 'p', e: 'ǝ', f: 'ɟ', g: 'ƃ', h: 'ɥ', i: 'ᴉ', j: 'ɾ', k: 'ʞ', l: 'l', m: 'ɯ', n: 'u', o: 'o', p: 'd', q: 'b', r: 'ɹ', s: 's', t: 'ʇ', u: 'n', v: 'ʌ', w: 'ʍ', x: 'x', y: 'ʎ', z: 'z', A: '∀', B: 'q', C: 'Ɔ', D: 'p', E: 'Ǝ', F: 'Ⅎ', G: 'פ', H: 'H', I: 'I', J: 'ɾ', K: 'ʞ', L: '˥', M: 'W', N: 'N', O: 'O', P: 'd', Q: 'Q', R: 'ɹ', S: 'S', T: '┴', U: '∩', V: 'Λ', W: 'M', X: 'X', Y: '⅄', Z: 'Z' }[c] || c)).join('') },
    { name: 'Wide', convert: t => [...t].map(c => c + '　').join('').trim() },
];

const LOVE_MSGS = [
    'Every moment with you feels like a beautiful dream I never want to wake from. 💕',
    'You are the missing piece in my life. With you, everything feels complete. 💝',
    'In a world full of temporary things, you are a perpetual feeling. ♾️💕',
    'My heart smiles whenever I think of you. You are my sunshine on cloudy days. ☀️💗',
    'Distance means so little when someone means so much. 💌',
    'You are the reason I believe in love. 💖',
    'Every love song makes sense now that I met you. 🎵💕',
];

const THANKS_MSGS = [
    'Thank you for being a blessing in my life. 🙏',
    'Gratitude unlocks the fullness of life. Thank you for everything! 💛',
    'Your kindness does not go unnoticed. Thank you from the bottom of my heart. 💖',
    'Thank you for making the world a better place with your presence. 🌍💛',
    'I am grateful for every moment of support and kindness you have shown. 🙏✨',
];

let eagleplug = async (m, { conn, reply, command, q, args, prefix }) => {

    // ── fancy / fancytext / fancymenu ─────────────────────────────────
    if (['fancy', 'fancytext', 'fancymenu'].includes(command)) {
        if (!q) {
            const styleList = FANCY_STYLES.map((s, i) => `┃❍ *${i+1}.* ${s.convert('Hello World')} — *${s.name}*`).join('\n');
            return reply(`╭══〘 *🔤 FANCY TEXT* 〙═⊷\n┃❍ *Usage:* ${prefix}fancy <text>\n┃❍ *Available Styles:*\n${styleList}\n╰══════════════════`);
        }
        const results = FANCY_STYLES.map(s => `*${s.name}:*\n${s.convert(q)}`).join('\n\n');
        return reply(`╭══〘 *🔤 FANCY TEXT* 〙═⊷\n┃❍ *Original:* ${q}\n╰══════════════════\n\n${results}`);
    }

    // ── loveletters / loveletter / lovemsg / lovemenu ─────────────────
    if (['loveletters', 'loveletter', 'lovemsg', 'lovemenu'].includes(command)) {
        const target = m.quoted?.pushname || m.quoted?.sender?.split('@')[0] || q || 'you';
        const msg = LOVE_MSGS[Math.floor(Math.random() * LOVE_MSGS.length)];
        return reply(`╭══〘 *💌 LOVE LETTER* 〙═⊷\n┃❍ *To:* ${target}\n┃❍ \n┃❍ ${msg}\n┃❍ \n┃❍ *With love* 💕\n╰══════════════════`);
    }

    // ── thanks / thanksgiving / thankyou / thanksmenu ─────────────────
    if (['thanks', 'thanksgiving', 'thanxgiving', 'thankyou', 'thanksmenu'].includes(command)) {
        const target = m.quoted?.pushname || m.quoted?.sender?.split('@')[0] || q || 'you';
        const msg = THANKS_MSGS[Math.floor(Math.random() * THANKS_MSGS.length)];
        return reply(`╭══〘 *🙏 THANKSGIVING* 〙═⊷\n┃❍ *To:* ${target}\n┃❍ \n┃❍ ${msg}\n┃❍ \n┃❍ _Sent with gratitude_ 💛\n╰══════════════════`);
    }
};

eagleplug.help = ['fancytext'];
eagleplug.tags = ['fancy'];
eagleplug.command = ['fancy', 'fancytext', 'fancymenu', 'loveletters', 'loveletter', 'lovemsg', 'lovemenu', 'thanks', 'thanksgiving', 'thanxgiving', 'thankyou', 'thanksmenu'];
module.exports = eagleplug;
