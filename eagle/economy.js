const { getUser, getLevel, xpToNextLevel, getLevelTitle, addCoins, removeCoins } = require('../library/lib/userdb');

const DAILY_COINS = 100;
const DAILY_COINS_PREMIUM = 250;
const DAILY_MS = 24 * 60 * 60 * 1000;

function formatTime(ms) {
    const h = Math.floor(ms / 3600000);
    const m = Math.floor((ms % 3600000) / 60000);
    return `${h}h ${m}m`;
}

let eagleplug = async (m, { conn, command, reply, prefix, args, q, sender, isPremium, isOwner, pushname }) => {

    if (command === 'balance' || command === 'bal' || command === 'coins' || command === 'wallet') {
        const user = getUser(sender);
        const level = getLevel(user.xp);
        const title = getLevelTitle(level);
        const toNext = xpToNextLevel(user.xp);
        return reply(
            `💰 *${pushname}'s Wallet*\n` +
            `━━━━━━━━━━━━━━━━━━━\n` +
            `🪙 *Coins:* ${user.coins.toLocaleString()}\n` +
            `⚡ *XP:* ${user.xp.toLocaleString()}\n` +
            `🎖️ *Level:* ${level} — ${title}\n` +
            `📈 *Next Level:* ${toNext} XP needed\n` +
            `💬 *Messages:* ${user.totalMessages.toLocaleString()}\n` +
            `━━━━━━━━━━━━━━━━━━━\n` +
            `> Use *${prefix}daily* to claim coins!`
        );
    }

    if (command === 'daily') {
        const user = getUser(sender);
        const now = Date.now();
        const diff = now - (user.lastDaily || 0);
        if (diff < DAILY_MS && !isOwner) {
            const left = DAILY_MS - diff;
            return reply(`⏳ You already claimed your daily coins!\n\nCome back in *${formatTime(left)}*.`);
        }
        const reward = isPremium ? DAILY_COINS_PREMIUM : DAILY_COINS;
        user.lastDaily = now;
        addCoins(sender, reward);
        return reply(
            `✅ *Daily Coins Claimed!*\n\n` +
            `🪙 You received *${reward} coins*${isPremium ? ' (Premium 2.5x bonus!)' : ''}!\n` +
            `💰 New balance: *${user.coins.toLocaleString()} coins*\n\n` +
            `> Come back tomorrow for more coins!`
        );
    }

    if (command === 'give' || command === 'transfer') {
        const target = m.mentionedJid?.[0] || (m.quoted ? m.quoted.sender : null);
        if (!target) return reply(`❌ Tag or reply to a user.\n\nUsage: ${prefix}give @user amount`);
        const amount = parseInt(args[args.length - 1]);
        if (!amount || amount <= 0) return reply(`❌ Enter a valid amount.\n\nUsage: ${prefix}give @user 50`);
        if (target === sender) return reply(`❌ You can't give coins to yourself.`);
        const success = removeCoins(sender, amount);
        if (!success) {
            const user = getUser(sender);
            return reply(`❌ Not enough coins! You have *${user.coins} coins*.`);
        }
        addCoins(target, amount);
        const targetUser = getUser(target);
        return reply(
            `✅ *Transfer Complete!*\n\n` +
            `🪙 Sent *${amount} coins* to @${target.split('@')[0]}\n` +
            `💰 Their new balance: *${targetUser.coins.toLocaleString()} coins*`,
            null, { mentions: [target] }
        );
    }

    if (command === 'leaderboard' || command === 'lb' || command === 'richlist' || command === 'top') {
        const users = global.db?.data?.users || {};
        const sorted = Object.entries(users)
            .filter(([, u]) => u.coins > 0)
            .sort(([, a], [, b]) => (b.coins || 0) - (a.coins || 0))
            .slice(0, 10);
        if (!sorted.length) return reply('🏆 *Leaderboard*\n\nNo coin data yet. Use *daily* to start!');
        const medals = ['🥇', '🥈', '🥉'];
        let text = `🏆 *Top Richest Users*\n━━━━━━━━━━━━━━━━━\n`;
        sorted.forEach(([jid, u], i) => {
            const icon = medals[i] || `${i + 1}.`;
            text += `${icon} @${jid.split('@')[0]} — *${(u.coins || 0).toLocaleString()} coins*\n`;
        });
        const mentions = sorted.map(([jid]) => jid);
        return conn.sendMessage(m.chat, { text, mentions }, { quoted: m });
    }

    if (command === 'rank' || command === 'level' || command === 'xp' || command === 'profile') {
        const targetJid = m.mentionedJid?.[0] || (m.quoted ? m.quoted.sender : sender);
        const user = getUser(targetJid);
        const level = getLevel(user.xp);
        const title = getLevelTitle(level);
        const toNext = xpToNextLevel(user.xp);
        const name = targetJid === sender ? pushname : `@${targetJid.split('@')[0]}`;
        const mentions = targetJid !== sender ? [targetJid] : [];

        const users = global.db?.data?.users || {};
        const sorted = Object.entries(users).sort(([, a], [, b]) => (b.xp || 0) - (a.xp || 0));
        const position = sorted.findIndex(([jid]) => jid === targetJid) + 1;

        return conn.sendMessage(m.chat, {
            text:
                `🎖️ *${name}'s Profile*\n` +
                `━━━━━━━━━━━━━━━━━━━\n` +
                `🌟 *Level:* ${level} — ${title}\n` +
                `⚡ *XP:* ${(user.xp || 0).toLocaleString()}\n` +
                `📈 *Next Level:* ${toNext} XP needed\n` +
                `🪙 *Coins:* ${(user.coins || 0).toLocaleString()}\n` +
                `💬 *Messages:* ${(user.totalMessages || 0).toLocaleString()}\n` +
                `🏆 *Global Rank:* #${position || '?'}\n` +
                `━━━━━━━━━━━━━━━━━━━`,
            mentions
        }, { quoted: m });
    }
};

eagleplug.command = ['balance', 'bal', 'coins', 'wallet', 'daily', 'give', 'transfer', 'leaderboard', 'lb', 'richlist', 'top', 'rank', 'level', 'xp', 'profile'];
eagleplug.tags = ['economy'];
eagleplug.help = ['balance', 'daily', 'give @user amount', 'leaderboard', 'rank'];

module.exports = eagleplug;
