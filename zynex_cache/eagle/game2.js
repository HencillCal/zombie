const { S } = require('../library/lib/style');

// ── TIC TAC TOE ──────────────────────────────────────────────────────────────
const TTT_SESSIONS = new Map();
const X = '❌', O = '⭕', EMPTY = '⬜';
const WIN_COMBOS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

const checkWinner = (board) => {
    for (const [a, b, c] of WIN_COMBOS) {
        if (board[a] !== EMPTY && board[a] === board[b] && board[b] === board[c]) return board[a];
    }
    return board.includes(EMPTY) ? null : 'draw';
};

const renderBoard = (board) => `${board[0]}${board[1]}${board[2]}\n${board[3]}${board[4]}${board[5]}\n${board[6]}${board[7]}${board[8]}`;

const aiMove = (board) => {
    // Try to win
    for (const [a, b, c] of WIN_COMBOS) {
        if (board[a] === O && board[b] === O && board[c] === EMPTY) return c;
        if (board[a] === O && board[c] === O && board[b] === EMPTY) return b;
        if (board[b] === O && board[c] === O && board[a] === EMPTY) return a;
    }
    // Block player
    for (const [a, b, c] of WIN_COMBOS) {
        if (board[a] === X && board[b] === X && board[c] === EMPTY) return c;
        if (board[a] === X && board[c] === X && board[b] === EMPTY) return b;
        if (board[b] === X && board[c] === X && board[a] === EMPTY) return a;
    }
    // Center
    if (board[4] === EMPTY) return 4;
    // Corners
    for (const i of [0, 2, 6, 8]) if (board[i] === EMPTY) return i;
    // Any
    return board.findIndex(c => c === EMPTY);
};

// ── WORD CHAIN GAME ───────────────────────────────────────────────────────────
const WCG_SESSIONS = new Map();
const STARTER_WORDS = ['apple', 'orange', 'eagle', 'banana', 'elephant', 'tiger', 'river', 'nature', 'beauty', 'kingdom'];

let eagleplug = async (m, { conn, reply, command, q, args, prefix, sender, from, pushname }) => {

    // ── TTT — Start game ──────────────────────────────────────────────
    if (['ttt', 'tttj', 'tttb', 'ttte'].includes(command)) {
        const board = Array(9).fill(EMPTY);
        TTT_SESSIONS.set(from, { board, players: [sender], current: sender, vsAI: false, symbols: { [sender]: X } });
        const nums = '1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣8️⃣9️⃣';
        const numBoard = nums.split('').filter((_, i) => i % 2 === 0);
        return reply(`╭══〘 *🎮 TIC TAC TOE* 〙═⊷\n┃❍ *Game started!*\n┃❍ *${pushname || sender.split('@')[0]}* = ${X}\n┃❍ Waiting for opponent to join\n╰══════════════════\n\n${renderBoard(board)}\n\n┃❍ Use: ${prefix}ttt join — to join\n┃❍ Pick position 1-9:\n1️⃣2️⃣3️⃣\n4️⃣5️⃣6️⃣\n7️⃣8️⃣9️⃣`);
    }

    // ── TTTAI — vs AI ────────────────────────────────────────────────
    if (command === 'tttai') {
        const board = Array(9).fill(EMPTY);
        TTT_SESSIONS.set(from + sender, { board, player: sender, vsAI: true, symbols: { [sender]: X, ai: O } });
        return reply(`╭══〘 *🎮 TIC TAC TOE vs AI* 〙═⊷\n┃❍ *${pushname || sender.split('@')[0]}* = ${X}\n┃❍ *AI* = ${O}\n┃❍ Your turn! Pick 1-9:\n╰══════════════════\n\n${renderBoard(board)}\n\n1️⃣2️⃣3️⃣\n4️⃣5️⃣6️⃣\n7️⃣8️⃣9️⃣`);
    }

    // ── TTT move ─────────────────────────────────────────────────────
    if (command === 'tttb' || command === 'ttte') {
        const pos = parseInt(args[0]);
        const session = TTT_SESSIONS.get(from + sender);
        if (!session) return reply(S('⚠️ No Game', [`*Tip:* Start one with ${prefix}tttai`]));
        if (!pos || pos < 1 || pos > 9) return reply(S('⚠️ Invalid Move', ['*Usage:* ttte <1-9>']));
        const idx = pos - 1;
        const { board } = session;
        if (board[idx] !== EMPTY) return reply('⚠️ That cell is already taken! Pick another.');
        board[idx] = X;
        const playerWin = checkWinner(board);
        if (playerWin === X) {
            TTT_SESSIONS.delete(from + sender);
            return reply(`╭══〘 *🎮 TIC TAC TOE* 〙═⊷\n┃❍ 🎉 *YOU WIN!*\n╰══════════════════\n\n${renderBoard(board)}`);
        }
        if (playerWin === 'draw') {
            TTT_SESSIONS.delete(from + sender);
            return reply(`╭══〘 *🎮 TIC TAC TOE* 〙═⊷\n┃❍ 🤝 *DRAW!*\n╰══════════════════\n\n${renderBoard(board)}`);
        }
        const aiIdx = aiMove(board);
        board[aiIdx] = O;
        const aiWin = checkWinner(board);
        if (aiWin === O) {
            TTT_SESSIONS.delete(from + sender);
            return reply(`╭══〘 *🎮 TIC TAC TOE* 〙═⊷\n┃❍ 🤖 *AI WINS!* Better luck next time!\n╰══════════════════\n\n${renderBoard(board)}`);
        }
        if (aiWin === 'draw') {
            TTT_SESSIONS.delete(from + sender);
            return reply(`╭══〘 *🎮 TIC TAC TOE* 〙═⊷\n┃❍ 🤝 *DRAW!*\n╰══════════════════\n\n${renderBoard(board)}`);
        }
        return reply(`╭══〘 *🎮 TIC TAC TOE vs AI* 〙═⊷\n┃❍ *AI played position ${aiIdx+1}*\n┃❍ Your turn! Pick 1-9:\n╰══════════════════\n\n${renderBoard(board)}`);
    }

    // ── WCG — Word Chain Game ─────────────────────────────────────────
    if (['wcg', 'wcgj', 'wcgb', 'wcge'].includes(command)) {
        const starter = STARTER_WORDS[Math.floor(Math.random() * STARTER_WORDS.length)];
        WCG_SESSIONS.set(from, {
            lastWord: starter,
            usedWords: new Set([starter]),
            players: [sender],
            currentPlayer: sender,
            scores: { [sender]: 0 },
        });
        return reply(`╭══〘 *🎮 WORD CHAIN GAME* 〙═⊷\n┃❍ *Game Started!*\n┃❍ Say a word starting with: *${starter.slice(-1).toUpperCase()}*\n┃❍ Last word: *${starter}*\n┃❍ Rules: Each word must start with the last letter of the previous word\n┃❍ Use ${prefix}wcge <word> to play\n╰══════════════════`);
    }

    // ── WCGAI — vs AI ────────────────────────────────────────────────
    if (command === 'wcgai') {
        const starter = STARTER_WORDS[Math.floor(Math.random() * STARTER_WORDS.length)];
        WCG_SESSIONS.set(from + sender, { lastWord: starter, usedWords: new Set([starter]), vsAI: true, scores: { player: 0, ai: 0 } });
        return reply(`╭══〘 *🎮 WORD CHAIN vs AI* 〙═⊷\n┃❍ *Starting word:* ${starter}\n┃❍ *Next letter:* ${starter.slice(-1).toUpperCase()}\n┃❍ Use ${prefix}wcgs <word> to play your word\n╰══════════════════`);
    }

    // ── WCGS — Submit word ────────────────────────────────────────────
    if (['wcgs', 'wcge'].includes(command)) {
        const word = (q || '').toLowerCase().trim();
        const key = command === 'wcgs' ? from + sender : from;
        const session = WCG_SESSIONS.get(key);
        if (!session) return reply(S('⚠️ No Game', [`*Tip:* Start with ${prefix}wcg or ${prefix}wcgai`]));
        if (!word) return reply(S('⚠️ No Word', [`*Usage:* ${prefix}${command} <word>`]));
        if (word.length < 2) return reply('⚠️ Word too short! Minimum 2 letters.');
        if (word[0] !== session.lastWord.slice(-1)) return reply(`⚠️ Word must start with *${session.lastWord.slice(-1).toUpperCase()}*! Last word: ${session.lastWord}`);
        if (session.usedWords.has(word)) return reply(`⚠️ *${word}* was already used! Try another.`);
        session.usedWords.add(word);
        if (session.scores?.player !== undefined) session.scores.player += word.length;
        session.lastWord = word;
        // AI responds with a random word starting with the last letter
        const aiWords = ['apple', 'elephant', 'tiger', 'river', 'eagle', 'nest', 'tree', 'earth', 'horizon', 'nature', 'east', 'night', 'throne', 'empire', 'elegant'];
        const nextLetter = word.slice(-1);
        const aiWord = aiWords.find(w => !session.usedWords.has(w) && w[0] === nextLetter) || null;
        if (!aiWord) {
            WCG_SESSIONS.delete(key);
            return reply(`╭══〘 *🎮 WORD CHAIN* 〙═⊷\n┃❍ 🎉 *You WIN!* AI has no word starting with *${nextLetter.toUpperCase()}*\n┃❍ *Score:* ${session.scores?.player || word.length} pts\n╰══════════════════`);
        }
        session.usedWords.add(aiWord);
        if (session.scores?.ai !== undefined) session.scores.ai += aiWord.length;
        session.lastWord = aiWord;
        return reply(`╭══〘 *🎮 WORD CHAIN vs AI* 〙═⊷\n┃❍ ✅ *Your word:* ${word}\n┃❍ 🤖 *AI word:* ${aiWord}\n┃❍ *Next letter:* ${aiWord.slice(-1).toUpperCase()}\n┃❍ *Score:* You ${session.scores?.player} | AI ${session.scores?.ai}\n╰══════════════════`);
    }
};

eagleplug.help = ['game2'];
eagleplug.tags = ['game'];
eagleplug.command = ['ttt', 'tttai', 'tttj', 'tttb', 'ttte', 'wcg', 'wcgai', 'wcgb', 'wcgj', 'wcge', 'wcgs'];
module.exports = eagleplug;
