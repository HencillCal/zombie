let eagleplug = async (m, { reply, text, command }) => {
    if (command === 'roll' || command === 'dice') {
        const sides = parseInt(text) || 6;
        if (sides < 2 || sides > 100) return reply('⚠️ Dice sides must be between 2 and 100.');
        const result = Math.floor(Math.random() * sides) + 1;
        return reply(`🎲 You rolled a *${sides}*-sided dice and got: *${result}*!\n\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`);
    }
    if (command === '8ball') {
        const q = text;
        if (!q) return reply('🎱 Usage: .8ball <your question>');
        const answers = [
            'It is certain ✅', 'Without a doubt ✅', 'Yes definitely ✅', 'You may rely on it ✅',
            'As I see it, yes ✅', 'Most likely ✅', 'Outlook good ✅', 'Yes ✅', 'Signs point to yes ✅',
            'Reply hazy, try again 🤔', 'Ask again later 🤔', 'Better not tell you now 🤔',
            'Cannot predict now 🤔', 'Concentrate and ask again 🤔',
            "Don't count on it ❌", 'My reply is no ❌', 'My sources say no ❌',
            'Outlook not so good ❌', 'Very doubtful ❌'
        ];
        return reply(`🎱 *Magic 8 Ball*\n\n❓ ${q}\n\n🔮 *${answers[Math.floor(Math.random() * answers.length)]}*\n\n> _𝗭𝗬𝗡𝗘𝗫-𝗠𝗗_`);
    }
};

eagleplug.help = ['dice'];
eagleplug.tags = ['game'];
eagleplug.command = ['dice', 'roll', '8ball'];
module.exports = eagleplug;
