const fetch = require('node-fetch');

let eagleplug = async (m, { reply }) => {
    try {
        const res = await fetch('https://api.adviceslip.com/advice', {
            headers: { 'Cache-Control': 'no-cache' }
        });
        const data = await res.json();
        reply(`💡 *Advice #${data.slip.id}*\n\n_"${data.slip.advice}"_`);
    } catch (e) {
        reply(`❌ Failed to fetch advice: ${e.message}`);
    }
};

eagleplug.command = ['advice'];
eagleplug.tags = ['fun'];
eagleplug.help = ['advice'];

module.exports = eagleplug;
