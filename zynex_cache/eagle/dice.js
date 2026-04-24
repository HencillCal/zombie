const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, text, command }) => {
    if (command === 'roll' || command === 'dice') {
        const sides = parseInt(text) || 6;
        if (sides < 2 || sides > 100) return reply(S('⚠️ Invalid Sides', ['*Reason:* Dice sides must be between 2 and 100.']));
        const result = Math.floor(Math.random() * sides) + 1;
        return reply(S('🎲 Dice Roll', [
            `*Sides:* ${sides}`,
            `*Result:* 🎲 ${result}`,
        ]));
    }
    if (command === '8ball') {
        if (!text) return reply(S('🎱 Magic 8 Ball', ['*Usage:* .8ball <your question>']));
        const answers = [
            'It is certain ✅', 'Without a doubt ✅', 'Yes definitely ✅',
            'You may rely on it ✅', 'As I see it, yes ✅', 'Most likely ✅',
            'Outlook good ✅', 'Yes ✅', 'Signs point to yes ✅',
            'Reply hazy, try again 🤔', 'Ask again later 🤔',
            'Better not tell you now 🤔', 'Cannot predict now 🤔',
            "Don't count on it ❌", 'My reply is no ❌',
            'My sources say no ❌', 'Outlook not so good ❌', 'Very doubtful ❌'
        ];
        return reply(S('🎱 Magic 8 Ball', [
            `*Question:* ${text}`,
            `*Answer:* ${answers[Math.floor(Math.random() * answers.length)]}`,
        ]));
    }
};

eagleplug.help = ['dice'];
eagleplug.tags = ['game'];
eagleplug.command = ['dice', 'roll', '8ball'];
module.exports = eagleplug;
