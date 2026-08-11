const { generateWAMessageFromContent } = require('@whiskeysockets/baileys');

// ─── Button helper ──────────────────────────────────────────────────────────
const sendButtons = async (conn, chat, quoted, body, buttons, footer = '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃') => {
    const msg = generateWAMessageFromContent(chat, {
        viewOnceMessage: { message: {
            messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
            interactiveMessage: {
                body: { text: body }, footer: { text: footer },
                nativeFlowMessage: { buttons },
            },
        }},
    }, { quoted });
    await conn.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id });
};

// ─── Templates ──────────────────────────────────────────────────────────────
const templates = {
    romantic: [
        `💌 *Love Letter — Romantic*\n\nMy dearest {name},\n\nEvery morning I open my eyes and my first thought is you. Not the weather, not the day ahead — just you. Your smile, your laugh, the way you say my name like it means something beautiful.\n\nI have loved sunsets and old songs and coffee on cold mornings, but none compare to loving you. You have made ordinary moments extraordinary simply by being in them.\n\nI don't know how many lifetimes existed before this one, but I know none of them mattered until I found you. You are my home.\n\n_Forever yours, with all my heart._ 💕`,
        `💌 *Love Letter — Romantic*\n\nTo {name},\n\nThere are a million things I love about you. The way you laugh at your own jokes before finishing them. The way your eyes light up when you talk about something you care about. The way you make every room warmer just by walking into it.\n\nWith every passing day, I love you more than I did yesterday — and less than I will tomorrow.\n\nYou are the reason I understand every love song ever written. 🌹`,
        `💌 *Love Letter — Romantic*\n\n{name}, my love,\n\nIf I could give you one thing, it would be the ability to see yourself through my eyes — only then would you understand how truly incredible you are.\n\nA simple walk feels like an adventure with you. A quiet evening becomes the most beautiful thing in the world when you're beside me.\n\nI choose you. Every day, every time, without hesitation. ❤️`,
        `💌 *Love Letter — Romantic*\n\nDearest {name},\n\nThey say home is a place, but I've learned it's a person. Everywhere you are is where I want to be.\n\nYou've shown me that love isn't fireworks every day — it's also the quiet mornings, the shared silences, the inside jokes that mean nothing to anyone but us.\n\nThank you for being my favourite person on the entire earth. 🥰`,
    ],
    deep: [
        `💌 *Love Letter — Deep*\n\n{name},\n\nLove, at its core, is not a feeling — it is a choice made every single day. And every day, without hesitation, I choose you.\n\nI have stared into the quiet parts of myself — the parts I hide from everyone — and you are the only person I have ever wanted to show them to. You don't just love my light. You sit in my darkness and hold my hand until it passes.\n\nThat is the deepest love I know — not passion alone, but presence. Not the good days, but *all* the days.\n\nYou have seen me at my worst and loved me anyway. That changes a person. You have changed me.`,
        `💌 *Love Letter — Deep*\n\nTo {name},\n\nThere is a kind of love that doesn't announce itself. It just quietly rearranges your priorities, rewrites what you thought you wanted, and makes you realise everything you needed was standing right in front of you.\n\nThat's what you did. Without fanfare. Without drama. Just steady, patient, real.\n\nI used to think depth was found in grand gestures. You taught me it lives in the ordinary — in the way you remember small things, in the way you listen like what I'm saying actually matters.\n\nI am more myself because of you. That is everything.`,
        `💌 *Love Letter — Deep*\n\n{name},\n\nI think we recognise souls before we recognise faces. Long before I knew your name, something in me already knew you were important.\n\nLoving you has taught me patience. It has taught me that real intimacy is terrifying and worth every second of the fear. It has taught me that vulnerability is not weakness — it is the only honest thing two people can offer each other.\n\nThank you for being brave enough to love and be loved in return. I don't take that lightly.`,
        `💌 *Love Letter — Deep*\n\nDear {name},\n\nI have been thinking about what it means to truly know someone. Not their surface — their habits and preferences and quirks — but the *underneath*. The fears they don't say out loud. The dreams they've almost given up on. The version of themselves they hope someone will one day understand.\n\nI want to know all of that. I want to be the person who holds all of that for you, safely, without judgment.\n\nBecause you deserve to be *fully* known. And I am willing to spend a lifetime learning you.`,
    ],
    funny: [
        `💌 *Love Letter — Funny*\n\nDear {name},\n\nI tried to write you a poem. It was terrible. I tried to bake you a cake. I burned it. I tried to learn guitar for you. My neighbours filed a noise complaint.\n\nBut here I am — still trying. Because you're the only person who makes me want to embarrass myself repeatedly in the name of something as ridiculous and wonderful as love.\n\nYou laugh at my jokes even when they're bad. You pretend my cooking is edible. You watch my terrible movies without complaining (much).\n\nIn conclusion — you're stuck with me. Sorry not sorry. 😂❤️`,
        `💌 *Love Letter — Funny*\n\nTo {name},\n\nScientists say humans have 37 trillion cells. All 37 trillion of mine are faintly obsessed with you, which is frankly inconvenient.\n\nI had plans. Goals. A whole personality that didn't revolve around texting you memes at 2am. And then you showed up and ruined everything in the best possible way.\n\nI'd sue you for damages but honestly the damages are worth it. You're a menace and I love you completely. 🙃`,
        `💌 *Love Letter — Funny*\n\nHi {name},\n\nI've been told I should be more romantic. So here I am, writing you a letter instead of just texting "u up?" like a normal person.\n\nYou make me want to be better. Less chaotic. Slightly more functional as a human. I haven't fully succeeded yet but I'm trying, which I think counts for something.\n\nAlso you're hot. That's really the whole letter. The rest was just padding. 🔥😂`,
        `💌 *Love Letter — Funny*\n\nDear {name},\n\nLoving you is like signing a terms and conditions I didn't fully read — I'm in way too deep to back out now and honestly the features are great.\n\nPros: you're funny, you're kind, you actually listen when I talk, and you have excellent taste (you chose me, after all).\n\nCons: I'm completely ruined for anyone else. Cannot function properly without your texts. Have started caring about things just because you care about them.\n\nOverall rating: 10/10 would fall in love again. 💯`,
    ],
    lesbian: [
        `💌 *Love Letter — Lesbian*\n\n{name},\n\nThere is something sacred about love between two women. It's quiet and fierce at the same time. It's knowing looks across crowded rooms. It's hands that find each other in the dark.\n\nBefore you, I didn't know love could feel this safe. You have never asked me to be less than I am. You love every layer of me — the confident parts and the uncertain ones, the loud days and the quiet ones.\n\nWith you, I am exactly who I was always meant to be.\n\nI love you — endlessly, fearlessly, completely. 💜`,
        `💌 *Love Letter — Lesbian*\n\nTo my {name},\n\nThey never wrote our kind of love story in the books I grew up reading. So we're writing it ourselves — with every morning coffee and every late-night conversation, every ordinary Tuesday that feels extraordinary because you're in it.\n\nYou are proof that love gets to look exactly like us. And I wouldn't have it any other way.\n\nHere's to us. Here's to this. 🌸`,
        `💌 *Love Letter — Lesbian*\n\nDearest {name},\n\nYou make loving look easy. The way you give it — generously, fully, without keeping score — has shown me a version of love I didn't know existed.\n\nI want to love you back with that same fullness. I want to be the person who shows up for you the way you've always deserved.\n\nYou are my favourite girl. My home. My reason. 💗`,
        `💌 *Love Letter — Lesbian*\n\n{name},\n\nWe were both trying to find ourselves when we found each other. And maybe that's the whole point — that we weren't lost at all. We were just looking for the same thing in different places until we looked up and found each other.\n\nI love who I am when I'm with you. I love who you are, period.\n\nTwo women, building something real. Nothing has ever felt more right. 🌺`,
    ],
    gay: [
        `💌 *Love Letter — Gay*\n\n{name},\n\nThe world told us love was supposed to look a certain way. You and I looked at each other and decided to love anyway — loudly, proudly, without apology.\n\nThere is nothing more powerful than two people who choose each other every day against every doubt the world puts in front of them.\n\nYou are my partner, my best friend, my person. When everything else is uncertain, you are the one thing I am absolutely sure of.\n\nHere's to us — two kings, building something beautiful. 👑❤️`,
        `💌 *Love Letter — Gay*\n\nTo {name},\n\nI used to think strength meant not needing anyone. And then I needed you and realised I had the whole definition wrong.\n\nNeeding you — wanting you — choosing you every day — that is the strongest thing I have ever done. Because it is the most honest thing. And honesty takes courage.\n\nYou make me brave. I hope I do the same for you. 🔱`,
        `💌 *Love Letter — Gay*\n\nDear {name},\n\nLove is political when the world makes it that way. But when I'm with you, it's just love. It's just two people who found each other and decided to hold on.\n\nI am proud of what we are. I am proud of you. I am proud of us.\n\nThank you for loving me back in a world that didn't always say we could. 🏳️‍🌈`,
        `💌 *Love Letter — Gay*\n\n{name},\n\nYou laugh like the whole room should join in. You love like you've got more than enough and want to share it. You care about people the way not many men allow themselves to.\n\nI fell in love with your softness as much as your strength. The way you can be both at once is something I want to spend my whole life watching.\n\nYou are something rare. I plan to cherish that. 💙`,
    ],
    heartbreak: [
        `💌 *Love Letter — Heartbreak*\n\n{name},\n\nI write this not with anger, but with a sadness so quiet it has made a home in my chest. There are things I never got to say, and maybe that's why I'm saying them now — when it's too late to change anything.\n\nI still love you. I want you to know that clearly. But love is not always enough, and learning that is the loneliest lesson.\n\nI'll carry the good parts of us with me always — the laughter, the inside jokes, the way you made ordinary days feel important. Those things belong to me now.\n\nI hope you find whatever you were looking for. Goodbye, and thank you. 💔`,
        `💌 *Love Letter — Heartbreak*\n\nTo {name},\n\nI've been trying to write this for weeks. Every version sounds either too angry or too desperate, and I am neither. I am just sad — honestly, simply sad.\n\nWe were good together in the ways that count and wrong together in the ways that lasted. That's the painful math of it.\n\nI don't regret loving you. I don't think I ever will. But I'm learning that moving on isn't betrayal. It's just the next chapter.\n\nBe well. Please be well. 🖤`,
        `💌 *Love Letter — Heartbreak*\n\n{name},\n\nThey say time heals everything. I hope they're right. Right now, time just feels like distance between who we were and who we're becoming without each other.\n\nI miss you in specific ways. Your voice when you're excited about something. The texts you'd send that made no sense and made me laugh anyway.\n\nI don't know if you miss any part of me. But I hope something about loving me was worth it.\n\nTake care of yourself. 💌`,
        `💌 *Love Letter — Heartbreak*\n\nDear {name},\n\nLetting go of someone you love is not a single moment. It's a hundred small moments every day — putting your mug back in the cabinet, deleting old voice messages, not texting you the funny thing that happened.\n\nI'm getting there. Slowly. But I want you to know that what we had was real to me. Every bit of it.\n\nYou were worth loving. I just wasn't the one meant to keep you.\n\nGoodbye, love. 🌧️`,
    ],
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const TYPES = ['romantic', 'deep', 'funny', 'lesbian', 'gay', 'heartbreak'];
const TYPE_EMOJIS = { romantic: '💕', deep: '💙', funny: '😂', lesbian: '💜', gay: '👑', heartbreak: '💔' };
const TYPE_LABELS = { romantic: '𝙻𝙾𝚅𝙴𝙻𝙴𝚃𝚃𝙴𝚁 𝚁𝙾𝙼𝙰𝙽𝚃𝙸𝙲', deep: '𝙻𝙾𝚅𝙴𝙻𝙴𝚃𝚃𝙴𝚁 𝙳𝙴𝙴𝙿', funny: '𝙻𝙾𝚅𝙴𝙻𝙴𝚃𝚃𝙴𝚁 𝙵𝚄𝙽𝙽𝚈', lesbian: '𝙻𝙾𝚅𝙴𝙻𝙴𝚃𝚃𝙴𝚁 𝙻𝙴𝚂𝙱𝙸𝙰𝙽', gay: '𝙻𝙾𝚅𝙴𝙻𝙴𝚃𝚃𝙴𝚁 𝙶𝙰𝚈', heartbreak: '𝙻𝙾𝚅𝙴𝙻𝙴𝚃𝚃𝙴𝚁 𝙷𝙴𝙰𝚁𝚃𝙱𝚁𝙴𝙰𝙺' };

// ─── Main plugin ─────────────────────────────────────────────────────────────
let eagleplug = async (m, { conn, args, reply, prefix, command }) => {

    const type = args[0]?.toLowerCase();

    // ── Show menu if no sub-command ──────────────────────────────────────────
    if (!type || !TYPES.includes(type)) {
        const menuBody =
            `─❒ 𝙻𝙾𝚅𝙴 𝙻𝙴𝚃𝚃𝙴𝚁 𝙼𝙴𝙽𝚄\n` +
            `│\n` +
            TYPES.map(t => `│⭔ ${TYPE_LABELS[t]}`).join('\n') +
            `\n│\n╰❒\n\n` +
            `_Tap a button or type:_\n` +
            `*${prefix}loveletters romantic [name]*\n` +
            `_name is optional — personalises the letter._`;

        const buttons = TYPES.map(t => ({
            name: 'quick_reply',
            buttonParamsJson: JSON.stringify({
                display_text: `${TYPE_EMOJIS[t]} ${t.charAt(0).toUpperCase() + t.slice(1)}`,
                id: `${prefix}loveletters ${t}`,
            }),
        }));

        return await sendButtons(conn, m.chat, m, menuBody, buttons, '💌 Love Letters • 𝐙𝐘𝐍𝐄𝐗-𝐌𝐃');
    }

    // ── Generate letter ──────────────────────────────────────────────────────
    // Resolve recipient name: @mention → pushname; args[1] → name; else default
    let recipientName = 'My Love';
    const mentioned = m.mentionedJid?.[0] || m.quoted?.sender;
    if (mentioned) {
        const contactName = conn.contacts?.[mentioned]?.notify || conn.contacts?.[mentioned]?.name;
        recipientName = contactName || mentioned.split('@')[0];
    } else if (args[1] && !args[1].startsWith('@')) {
        recipientName = args.slice(1).join(' ');
    }

    const letter = pick(templates[type]).replace(/\{name\}/g, recipientName);

    const thumbnail = 'https://files.catbox.moe/xwugjv.jpg';

    await conn.sendMessage(m.chat, {
        text: letter,
        contextInfo: {
            mentionedJid: mentioned ? [mentioned] : [],
            externalAdReply: {
                title: `${TYPE_EMOJIS[type]} ${type.charAt(0).toUpperCase() + type.slice(1)} Love Letter`,
                body: '𝐙𝐘𝐍𝐄𝐗-𝐌𝐃 • Love Letters',
                thumbnailUrl: thumbnail,
                sourceUrl: '',
                mediaType: 1,
                renderLargerThumbnail: false,
            },
        },
    }, { quoted: m });

    // React with the type emoji
    await conn.sendMessage(m.chat, { react: { text: TYPE_EMOJIS[type], key: m.key } });
};

eagleplug.command = ['loveletters', 'loveletter', 'lovemsg', 'lovemenu'];
eagleplug.tags = ['creative'];
eagleplug.help = ['loveletters [type] [name]', 'loveletters romantic Sarah'];

module.exports = eagleplug;
