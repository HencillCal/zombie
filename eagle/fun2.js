const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, q, args, prefix, sender, pushname, from }) => {

    // ── trivia / quiz ─────────────────────────────────────────────────
    if (['trivia', 'quiz'].includes(command)) {
        await reply(S('⏳ Loading Trivia...', []));
        try {
            const cat = args[0] ? `&category=${args[0]}` : '';
            const res = await axios.get(`https://opentdb.com/api.php?amount=1&type=multiple${cat}`, { timeout: 15000 });
            const q2 = res.data.results[0];
            if (!q2) throw new Error('No question found');
            const { decode } = require('html-entities');
            const question = decode(q2.question);
            const correct = decode(q2.correct_answer);
            const all = [...q2.incorrect_answers.map(decode), correct].sort(() => Math.random() - 0.5);
            const letters = ['A', 'B', 'C', 'D'];
            const options = all.map((a, i) => `┃❍ *${letters[i]}.* ${a}`).join('\n');
            const correctLetter = letters[all.indexOf(correct)];
            db_key = `trivia_${sender}`;
            global._triviaAnswers = global._triviaAnswers || {};
            global._triviaAnswers[sender] = { correct: correctLetter, answer: correct, expires: Date.now() + 60000 };
            return reply(`╭══〘 *❓ TRIVIA* 〙═⊷\n┃❍ *Category:* ${q2.category}\n┃❍ *Difficulty:* ${q2.difficulty}\n┃❍ *Question:*\n┃❍ ${question}\n${options}\n┃❍ _Reply with A, B, C, or D — Answer revealed in 60s_\n╰══════════════════`);
        } catch (e) {
            return reply(S('⚠️ Trivia Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── wyr / wouldyourather ─────────────────────────────────────────
    if (['wyr', 'wouldyourather', 'gecg'].includes(command)) {
        await reply(S('⏳ Loading...', []));
        try {
            const res = await axios.get('https://api.truthordarebot.xyz/v1/wyr', { timeout: 15000 });
            const question = res.data?.question;
            if (!question) throw new Error('No question');
            return reply(S('🤔 Would You Rather?', [`*Question:* ${question}`]));
        } catch (e) {
            const wyr = [
                'Rather have unlimited money OR unlimited knowledge?',
                'Rather be invisible OR be able to fly?',
                'Rather never use social media again OR never watch a movie/TV again?',
                'Rather always speak your mind OR never speak again?',
                'Rather be 10 years older OR 5 years younger?',
            ];
            return reply(S('🤔 Would You Rather?', [`*Question:* ${wyr[Math.floor(Math.random() * wyr.length)]}`]));
        }
    }

    // ── compliment ────────────────────────────────────────────────────
    if (command === 'compliment') {
        const name = m.quoted?.pushname || m.quoted?.sender?.split('@')[0] || pushname || 'you';
        try {
            const res = await axios.get('https://complimentr.com/api', { timeout: 10000 });
            const c = res.data?.compliment || 'You are absolutely amazing!';
            return reply(S('💌 Compliment', [`*To:* ${name}`, `*Message:* ${c}`]));
        } catch {
            return reply(S('💌 Compliment', [`*To:* ${name}`, `*Message:* You are absolutely amazing and everyone is lucky to have you! 🌟`]));
        }
    }

    // ── advice ────────────────────────────────────────────────────────
    if (command === 'advice') {
        try {
            const res = await axios.get('https://api.adviceslip.com/advice', { timeout: 10000 });
            const advice = res.data?.slip?.advice;
            if (!advice) throw new Error('No advice');
            return reply(S('💡 Advice', [`*Advice:* ${advice}`]));
        } catch {
            const advices = [
                'Be kind to yourself and others.', 'Take it one day at a time.',
                'Hard work always pays off eventually.', 'Believe in yourself — you got this!',
                'Sleep early, wake early, stay productive.', 'Your mindset shapes your reality.',
            ];
            return reply(S('💡 Advice', [`*Advice:* ${advices[Math.floor(Math.random() * advices.length)]}`]));
        }
    }

    // ── catfact ───────────────────────────────────────────────────────
    if (command === 'catfact') {
        try {
            const res = await axios.get('https://catfact.ninja/fact', { timeout: 10000 });
            return reply(S('🐱 Cat Fact', [`*Fact:* ${res.data?.fact || 'Cats sleep 12-16 hours a day!'}`]));
        } catch {
            return reply(S('🐱 Cat Fact', ['*Fact:* Cats have 32 muscles in each ear, allowing them to rotate them 180 degrees!']));
        }
    }

    // ── pickupline ────────────────────────────────────────────────────
    if (command === 'pickupline') {
        const lines = [
            'Are you a magician? Because whenever I look at you, everyone else disappears.',
            'Do you have a map? I keep getting lost in your eyes.',
            'Is your name Google? Because you have everything I've been searching for.',
            'Are you a Wi-Fi signal? Because I feel a connection.',
            "I'd say God bless you, but it looks like He already did.",
            'Are you a time traveler? Because I see you in my future.',
            'Do you believe in love at first swipe?',
        ];
        return reply(S('💘 Pick Up Line', [`*Line:* ${lines[Math.floor(Math.random() * lines.length)]}`]));
    }

    // ── ship / match ─────────────────────────────────────────────────
    if (['ship', 'match'].includes(command)) {
        const name1 = pushname || sender.split('@')[0];
        const name2 = m.quoted?.pushname || m.quoted?.sender?.split('@')[0] || (q || 'Mystery Person');
        const percent = Math.floor(Math.random() * 101);
        const meter = '❤'.repeat(Math.floor(percent / 10)) + '🤍'.repeat(10 - Math.floor(percent / 10));
        return reply(S('💘 Ship Meter', [
            `*${name1}* ❤️ *${name2}*`,
            `*Compatibility:* ${percent}%`,
            `*Love Meter:* ${meter}`,
            `*Status:* ${percent > 80 ? '🔥 Soulmates!' : percent > 60 ? '💑 Great Match!' : percent > 40 ? '😊 Good Vibes' : percent > 20 ? '😬 Complicated' : '💔 Oil & Water'}`,
        ]));
    }

    // ── quote / quotes ────────────────────────────────────────────────
    if (['quote', 'quotes'].includes(command)) {
        try {
            const res = await axios.get('https://api.quotable.io/random', { timeout: 10000 });
            return reply(S('💬 Quote', [`*Quote:* "${res.data?.content}"`, `*Author:* ${res.data?.author || 'Unknown'}`]));
        } catch {
            const quotes = [
                '"The only way to do great work is to love what you do." — Steve Jobs',
                '"In the middle of every difficulty lies opportunity." — Albert Einstein',
                '"It does not matter how slowly you go as long as you do not stop." — Confucius',
            ];
            return reply(S('💬 Quote', [quotes[Math.floor(Math.random() * quotes.length)]]));
        }
    }
};

eagleplug.help = ['fun2'];
eagleplug.tags = ['fun'];
eagleplug.command = ['trivia', 'quiz', 'wyr', 'wouldyourather', 'gecg', 'compliment', 'advice', 'catfact', 'pickupline', 'ship', 'match', 'quote', 'quotes'];
module.exports = eagleplug;
