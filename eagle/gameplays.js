// ── In-memory game sessions ──────────────────────────────────────────────────
const diceGames  = new Map(); // chatId → { players, scores, active }
const tttGames   = new Map(); // chatId → { board, players, turn, active }
const wcgGames   = new Map(); // chatId → { players, scores, lastWord, usedWords, active, begun }

// ── Helpers ──────────────────────────────────────────────────────────────────
const dice = () => Math.floor(Math.random() * 6) + 1;
const dieFace = n => ['⚀','⚁','⚂','⚃','⚄','⚅'][n - 1];

function renderBoard(board) {
    const sym = v => v === 1 ? '❌' : v === 2 ? '⭕' : '⬜';
    return [
        `${sym(board[0])}${sym(board[1])}${sym(board[2])}`,
        `${sym(board[3])}${sym(board[4])}${sym(board[5])}`,
        `${sym(board[6])}${sym(board[7])}${sym(board[8])}`
    ].join('\n');
}

function checkWin(b) {
    const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for (const [a,b2,c] of lines) if (b[a] && b[a] === b[b2] && b[a] === b[c]) return b[a];
    if (b.every(v => v)) return 0; // draw
    return null;
}

function tttAiMove(board) {
    // Simple AI: win > block > center > random
    for (let p = 2; p >= 1; p--) {
        for (let i = 0; i < 9; i++) {
            if (!board[i]) {
                board[i] = p;
                if (checkWin(board) === p) { board[i] = 0; return i; }
                board[i] = 0;
            }
        }
    }
    if (!board[4]) return 4;
    const corners = [0,2,6,8].filter(i => !board[i]);
    if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
    return board.findIndex(v => !v);
}

// ── Plugin ───────────────────────────────────────────────────────────────────
let eagleplug = async (m, { conn, reply, command, text, from, sender }) => {
    const id = from;
    const name = m.pushName || sender.split('@')[0];

    // ─── ROLL ─────────────────────────────────────────────────────────────────
    if (command === 'roll') {
        const n = dice();
        return reply(`🎲 *${name}* rolled ${dieFace(n)} — *${n}*`);
    }

    // ─── DICE GAME ────────────────────────────────────────────────────────────
    if (command === 'dice') {
        if (diceGames.has(id)) return reply('⚠️ A dice game is already running. Use *dicejoin* to join or *diceend* to end it.');
        diceGames.set(id, { players: [{ jid: sender, name }], scores: {}, active: true });
        return reply(`🎲 *Dice Game Started!*\n\n*${name}* created the game.\nOthers: use *dicejoin* to join.\nOwner: use *diceend* to roll & reveal results.`);
    }

    if (command === 'diceai' || command === 'dai') {
        const myRoll = dice();
        const aiRoll = dice();
        const result = myRoll > aiRoll ? `🏆 *You win!* (${dieFace(myRoll)} ${myRoll} vs 🤖 ${dieFace(aiRoll)} ${aiRoll})`
                     : myRoll < aiRoll ? `🤖 *AI wins!* (🤖 ${dieFace(aiRoll)} ${aiRoll} vs ${dieFace(myRoll)} ${myRoll})`
                     : `🤝 *Draw!* Both rolled ${dieFace(myRoll)} ${myRoll}`;
        return reply(`🎲 *Dice vs AI*\n\n${result}`);
    }

    if (command === 'dicejoin' || command === 'dj') {
        const g = diceGames.get(id);
        if (!g) return reply('❌ No dice game running. Start one with *dice*.');
        if (g.players.find(p => p.jid === sender)) return reply('⚠️ You already joined.');
        g.players.push({ jid: sender, name });
        return reply(`✅ *${name}* joined the dice game! (${g.players.length} players)`);
    }

    if (command === 'diceend' || command === 'de') {
        const g = diceGames.get(id);
        if (!g) return reply('❌ No dice game running.');
        diceGames.delete(id);
        const results = g.players.map(p => {
            const r = dice();
            return { name: p.name, roll: r };
        }).sort((a, b) => b.roll - a.roll);
        const board = results.map((p, i) => `${i === 0 ? '🏆' : `${i + 1}.`} *${p.name}* — ${dieFace(p.roll)} ${p.roll}`).join('\n');
        return reply(`🎲 *Dice Results!*\n\n${board}\n\n🏆 Winner: *${results[0].name}*`);
    }

    // ─── TIC-TAC-TOE ──────────────────────────────────────────────────────────
    if (command === 'tictactoe' || command === 'ttt') {
        if (tttGames.has(id)) return reply('⚠️ A tic-tac-toe game is already running. Use *ttte* to end it first.');
        const mentioned = m.mentionedJid?.[0];
        if (!mentioned) return reply(`❌ Tag a player to challenge!\nUsage: *ttt @user*`);
        tttGames.set(id, {
            board: Array(9).fill(0),
            players: [{ jid: sender, name }, { jid: mentioned, name: '?' }],
            turn: 0, active: true, ai: false
        });
        const p2 = '@' + mentioned.split('@')[0];
        return reply(`❌⭕ *Tic-Tac-Toe!*\n\n*${name}* (❌) vs *${p2}* (⭕)\n\n${p2} use *tttj* to accept.\n\nUse *tttb* to see the board, reply with a number 1-9 to place.`, { mentions: [mentioned] });
    }

    if (command === 'tttai') {
        if (tttGames.has(id)) return reply('⚠️ A game is already running. Use *ttte* to end it.');
        tttGames.set(id, {
            board: Array(9).fill(0),
            players: [{ jid: sender, name }, { jid: 'ai', name: '🤖 AI' }],
            turn: 0, active: true, ai: true
        });
        const g = tttGames.get(id);
        return reply(`❌⭕ *Tic-Tac-Toe vs AI!*\n\n*${name}* (❌) vs 🤖 AI (⭕)\nYou go first!\n\n${renderBoard(g.board)}\n\nReply with a number *1-9* to place your piece.`);
    }

    if (command === 'tttjoin' || command === 'tttj') {
        const g = tttGames.get(id);
        if (!g) return reply('❌ No game running. Start one with *ttt @user* or *tttai*.');
        if (g.players[1].jid !== sender) return reply('❌ This challenge is not for you.');
        g.players[1].name = name;
        return reply(`✅ *${name}* joined as ⭕!\n\n${renderBoard(g.board)}\n\n*${g.players[0].name}* (❌) goes first. Reply 1-9 to place.`);
    }

    if (command === 'tttboard' || command === 'tttb') {
        const g = tttGames.get(id);
        if (!g) return reply('❌ No tic-tac-toe game running.');
        const cur = g.players[g.turn];
        const sym = g.turn === 0 ? '❌' : '⭕';
        return reply(`${renderBoard(g.board)}\n\nTurn: *${cur.name}* ${sym}\nReply with 1-9 to place.`);
    }

    if (command === 'tttend' || command === 'ttte') {
        if (!tttGames.has(id)) return reply('❌ No game running.');
        tttGames.delete(id);
        return reply('🛑 Tic-Tac-Toe game ended.');
    }

    // handle moves: if message is a digit 1-9
    if (/^[1-9]$/.test(command) || (/^[1-9]$/.test(text?.trim()) && !command)) {
        const pos = parseInt((command || text).trim()) - 1;
        const g = tttGames.get(id);
        if (!g) return;
        const cur = g.players[g.turn];
        if (cur.jid !== sender && !g.ai) return;
        if (g.board[pos]) return reply('❌ That cell is taken! Choose another (1-9).');
        g.board[pos] = g.turn + 1;
        const winner = checkWin(g.board);
        if (winner !== null) {
            tttGames.delete(id);
            if (winner === 0) return reply(`${renderBoard(g.board)}\n\n🤝 *Draw!* Great game!`);
            const w = g.players[winner - 1];
            return reply(`${renderBoard(g.board)}\n\n🏆 *${w.name}* wins!`);
        }
        g.turn = g.turn === 0 ? 1 : 0;
        if (g.ai && g.turn === 1) {
            const aiPos = tttAiMove([...g.board]);
            g.board[aiPos] = 2;
            const winner2 = checkWin(g.board);
            if (winner2 !== null) {
                tttGames.delete(id);
                if (winner2 === 0) return reply(`${renderBoard(g.board)}\n\n🤝 *Draw!* Great game!`);
                return reply(`${renderBoard(g.board)}\n\n🏆 *🤖 AI* wins!`);
            }
            g.turn = 0;
            return reply(`${renderBoard(g.board)}\n\n🤖 AI placed. Your turn *${g.players[0].name}* (❌) — reply 1-9`);
        }
        const next = g.players[g.turn];
        const sym = g.turn === 0 ? '❌' : '⭕';
        return reply(`${renderBoard(g.board)}\n\nTurn: *${next.name}* ${sym} — reply 1-9`);
    }

    // ─── WORD CHAIN GAME (WCG) ────────────────────────────────────────────────
    if (command === 'wcg') {
        const g = wcgGames.get(id);
        if (!g || !g.begun) return reply('❌ No active word chain game. Use *wcgb* to start one.');
        if (!g.players.find(p => p.jid === sender)) return reply('❌ You are not in the game. Use *wcgj* to join.');
        const word = text?.trim()?.toLowerCase();
        if (!word || !/^[a-z]+$/.test(word)) return reply('❌ Please send a valid word (letters only).');
        if (g.usedWords.has(word)) return reply('❌ That word was already used! Try another.');
        if (g.lastWord && word[0] !== g.lastWord[g.lastWord.length - 1])
            return reply(`❌ Word must start with *"${g.lastWord[g.lastWord.length - 1].toUpperCase()}"*`);
        g.usedWords.add(word);
        g.lastWord = word;
        const p = g.players.find(p => p.jid === sender);
        if (p) p.score = (p.score || 0) + 1;
        return reply(`✅ *${name}* played: *${word.toUpperCase()}*\nNext word must start with: *"${word[word.length - 1].toUpperCase()}"*\n\nWords played: ${g.usedWords.size}`);
    }

    if (command === 'wcgai') {
        const g = wcgGames.get(id);
        if (!g || !g.begun) return reply('❌ No active word chain game.');
        const startLetter = g.lastWord ? g.lastWord[g.lastWord.length - 1] : 'a';
        const wordBank = ['apple','elephant','tiger','rabbit','bee','eagle','ant','tomato','ocean','nail','lion','nail','leaf','fox','xerus','snake'];
        const valid = wordBank.filter(w => w[0] === startLetter && !g.usedWords.has(w));
        if (!valid.length) return reply(`🤖 AI cannot find a word starting with *"${startLetter.toUpperCase()}"*. AI loses!`);
        const chosen = valid[Math.floor(Math.random() * valid.length)];
        g.usedWords.add(chosen);
        g.lastWord = chosen;
        return reply(`🤖 *AI* played: *${chosen.toUpperCase()}*\nNext word must start with: *"${chosen[chosen.length - 1].toUpperCase()}"*`);
    }

    if (command === 'wcgbegin' || command === 'wcgb') {
        if (wcgGames.has(id)) return reply('⚠️ A word chain game already exists. Use *wcge* to end it.');
        wcgGames.set(id, { players: [{ jid: sender, name, score: 0 }], usedWords: new Set(), lastWord: '', active: true, begun: false });
        return reply(`🔤 *Word Chain Game Created!*\n\n*${name}* created the game.\nOthers: use *wcgj* to join.\nWhen ready, owner sends *wcgb* again to start!\n\nRules: Each word must start with the last letter of the previous word.`);
    }

    if (command === 'wcgjoin' || command === 'wcgj') {
        const g = wcgGames.get(id);
        if (!g) return reply('❌ No word chain game. Use *wcgb* to create one.');
        if (g.begun) return reply('❌ Game already started.');
        if (g.players.find(p => p.jid === sender)) return reply('⚠️ You already joined.');
        g.players.push({ jid: sender, name, score: 0 });
        if (!g.begun && g.players[0].jid === sender) {
            g.begun = true;
            return reply(`🎮 Game started with ${g.players.length} players!\nSend *wcg <word>* to play. First word can be anything!`);
        }
        return reply(`✅ *${name}* joined! (${g.players.length} players)\nOwner: say *wcg <word>* to start playing!`);
    }

    if (command === 'wcgend' || command === 'wcge') {
        const g = wcgGames.get(id);
        if (!g) return reply('❌ No word chain game running.');
        const sorted = [...g.players].sort((a, b) => (b.score || 0) - (a.score || 0));
        const board = sorted.map((p, i) => `${i === 0 ? '🏆' : `${i + 1}.`} *${p.name}* — ${p.score || 0} pts`).join('\n');
        wcgGames.delete(id);
        return reply(`🏁 *Word Chain Game Over!*\n\n*Leaderboard:*\n${board}\n\nWords played: ${g.usedWords.size}`);
    }

    if (command === 'wcgscores' || command === 'wcgs') {
        const g = wcgGames.get(id);
        if (!g) return reply('❌ No word chain game running.');
        const sorted = [...g.players].sort((a, b) => (b.score || 0) - (a.score || 0));
        const board = sorted.map((p, i) => `${i + 1}. *${p.name}* — ${p.score || 0} pts`).join('\n');
        return reply(`📊 *WCG Scores*\n\n${board}\n\nLast word: *${g.lastWord?.toUpperCase() || 'None yet'}*\nWords played: ${g.usedWords.size}`);
    }
};

const allCmds = [
    'roll',
    'dice', 'diceai', 'dai', 'dicejoin', 'dj', 'diceend', 'de',
    'tictactoe', 'ttt', 'tttai', 'tttjoin', 'tttj', 'tttboard', 'tttb', 'tttend', 'ttte',
    'wcg', 'wcgai', 'wcgbegin', 'wcgb', 'wcgjoin', 'wcgj', 'wcgend', 'wcge', 'wcgscores', 'wcgs'
];

eagleplug.command = allCmds;
eagleplug.tags = ['fun'];
eagleplug.help = ['roll', 'dice', 'ttt @user', 'tttai', 'wcgb'];

module.exports = eagleplug;
