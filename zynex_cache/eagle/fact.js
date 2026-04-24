const fetch = require('node-fetch');

let eagleplug = async (m, { command, reply }) => {
    try {
        if (command === 'catfact') {
            const res = await fetch('https://catfact.ninja/fact');
            const data = await res.json();
            reply(`🐱 *Cat Fact*\n\n${data.fact}`);
        } else {
            const res = await fetch('https://uselessfacts.jsph.pl/random.json?language=en');
            const data = await res.json();
            reply(`💡 *Random Fact*\n\n${data.text}`);
        }
    } catch (e) {
        reply(`❌ Failed to fetch fact: ${e.message}`);
    }
};

eagleplug.command = ['fact', 'randomfact', 'catfact'];
eagleplug.tags = ['fun'];
eagleplug.help = ['fact', 'catfact'];

module.exports = eagleplug;
