const fetch = require('node-fetch');

const fallbackLines = [
    "Are you a magician? Because whenever I look at you, everyone else disappears.",
    "Do you have a map? I keep getting lost in your eyes.",
    "Are you a parking ticket? Because you've got 'fine' written all over you.",
    "Is your name Google? Because you have everything I've been searching for.",
    "Do you believe in love at first sight, or should I walk by again?",
    "Are you a camera? Because every time I look at you, I smile.",
    "Can I follow you home? Cause my parents always told me to follow my dreams.",
    "Do you have a Band-Aid? Because I just scraped my knee falling for you.",
    "If you were a vegetable, you'd be a cute-cumber.",
    "Is there an airport nearby or is that just my heart taking off?",
    "Do you have a sunburn, or are you always this hot?",
    "Are you made of copper and tellurium? Because you're CuTe.",
    "I must be a snowflake, because I've fallen for you.",
    "If beauty were time, you'd be an eternity.",
    "Are you a loan? Because you have my interest.",
];

let eagleplug = async (m, { reply }) => {
    try {
        const res = await fetch('https://rogue-api.up.railway.app/api/pickupline', {
            headers: { 'User-Agent': 'ZynexMD' }
        });
        if (!res.ok) throw new Error('API unavailable');
        const data = await res.json();
        const line = data?.pickup_line || data?.line || data?.message;
        if (!line) throw new Error('Empty response');
        reply(`💘 *Pickup Line*\n\n_"${line}"_`);
    } catch {
        const line = fallbackLines[Math.floor(Math.random() * fallbackLines.length)];
        reply(`💘 *Pickup Line*\n\n_"${line}"_`);
    }
};

eagleplug.command = ['pickupline', 'pickup', 'flirt'];
eagleplug.tags = ['fun'];
eagleplug.help = ['pickupline'];

module.exports = eagleplug;
