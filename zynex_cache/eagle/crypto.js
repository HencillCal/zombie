const axios = require('axios');
const { S } = require('../library/lib/style');
const CG = 'https://api.coingecko.com/api/v3';

const COIN_IDS = { btc: 'bitcoin', eth: 'ethereum', bnb: 'binancecoin', sol: 'solana', xrp: 'ripple', ada: 'cardano', doge: 'dogecoin', matic: 'matic-network', dot: 'polkadot', ltc: 'litecoin', link: 'chainlink', avax: 'avalanche-2', shib: 'shiba-inu', usdt: 'tether', usdc: 'usd-coin' };
const fmt = (n) => n >= 1e12 ? `$${(n/1e12).toFixed(2)}T` : n >= 1e9 ? `$${(n/1e9).toFixed(2)}B` : n >= 1e6 ? `$${(n/1e6).toFixed(2)}M` : `$${Number(n).toLocaleString()}`;

let eagleplug = async (m, { conn, reply, command, q, args, prefix }) => {

    // ── crypto-price / cryptoprice / price ────────────────────────────
    if (['crypto-price', 'cryptoprice', 'price'].includes(command)) {
        if (!q && !args[0]) return reply(S('🪙 Crypto Price', [`*Usage:* ${prefix}${command} <symbol or name>`, `*Example:* ${prefix}cryptoprice btc`, `*Symbols:* btc, eth, bnb, sol, xrp, ada, doge...`]));
        const input = (q || args[0]).toLowerCase();
        const id = COIN_IDS[input] || input;
        await reply(S('⏳ Fetching Price...', []));
        try {
            const res = await axios.get(`${CG}/coins/${id}`, { timeout: 15000 });
            const c = res.data;
            const p = c.market_data;
            return reply(S(`🪙 ${c.name} (${c.symbol?.toUpperCase()})`, [
                `*Price (USD):* $${p.current_price?.usd?.toLocaleString()}`,
                `*Price (KES):* KES ${p.current_price?.kes?.toLocaleString() || 'N/A'}`,
                `*24h Change:* ${p.price_change_percentage_24h?.toFixed(2)}% ${p.price_change_percentage_24h >= 0 ? '📈' : '📉'}`,
                `*Market Cap:* ${fmt(p.market_cap?.usd)}`,
                `*Volume (24h):* ${fmt(p.total_volume?.usd)}`,
                `*ATH:* $${p.ath?.usd?.toLocaleString()}`,
                `*Rank:* #${c.market_cap_rank}`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Not Found', [`*Coin:* ${input}`, `*Reason:* ${e.message}`]));
        }
    }

    // ── top-crypto / topcrypto ────────────────────────────────────────
    if (['top-crypto', 'topcrypto', 'crypto'].includes(command)) {
        const limit = parseInt(args[0]) || 10;
        await reply(S('⏳ Fetching Top Coins...', []));
        try {
            const res = await axios.get(`${CG}/coins/markets`, { params: { vs_currency: 'usd', order: 'market_cap_desc', per_page: Math.min(limit, 20), page: 1 }, timeout: 15000 });
            const list = res.data.map((c, i) => `┃❍ *${i+1}.* ${c.symbol?.toUpperCase()} — $${c.current_price?.toLocaleString()} ${c.price_change_percentage_24h >= 0 ? '📈' : '📉'}${c.price_change_percentage_24h?.toFixed(1)}%`).join('\n');
            return reply(`╭══〘 *🪙 TOP ${Math.min(limit, 20)} CRYPTO* 〙═⊷\n${list}\n╰══════════════════`);
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── crypto-convert / cryptoconvert / cconvert ─────────────────────
    if (['crypto-convert', 'cryptoconvert', 'cconvert'].includes(command)) {
        if (!q) return reply(S('🔄 Crypto Convert', [`*Usage:* ${prefix}${command} <amount> <from> <to>`, `*Example:* ${prefix}cryptoconvert 1 btc usd`]));
        const parts = q.trim().split(/\s+/);
        if (parts.length < 3) return reply(S('⚠️ Format Error', [`*Usage:* ${prefix}${command} <amount> <from> <to>`]));
        const [amount, from2, to2] = parts;
        const fromId = COIN_IDS[from2.toLowerCase()] || from2.toLowerCase();
        await reply(S('⏳ Converting...', []));
        try {
            const res = await axios.get(`${CG}/simple/price`, { params: { ids: fromId, vs_currencies: to2.toLowerCase() }, timeout: 15000 });
            const rate = res.data?.[fromId]?.[to2.toLowerCase()];
            if (!rate) throw new Error('Conversion not found');
            return reply(S('🔄 Crypto Conversion', [
                `*Amount:* ${amount} ${from2.toUpperCase()}`,
                `*Result:* ${(parseFloat(amount) * rate).toLocaleString()} ${to2.toUpperCase()}`,
                `*Rate:* 1 ${from2.toUpperCase()} = ${rate.toLocaleString()} ${to2.toUpperCase()}`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── crypto-news / cryptonews ──────────────────────────────────────
    if (['crypto-news', 'cryptonews'].includes(command)) {
        await reply(S('⏳ Fetching News...', []));
        try {
            const res = await axios.get(`${CG}/news`, { timeout: 15000 });
            const articles = res.data?.data?.slice(0, 5) || [];
            if (!articles.length) throw new Error('No news found');
            const list = articles.map((a, i) => `┃❍ *${i+1}.* ${a.title?.slice(0, 80)}`).join('\n');
            return reply(`╭══〘 *🪙 CRYPTO NEWS* 〙═⊷\n${list}\n╰══════════════════`);
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── crypto-index / cryptoindex ────────────────────────────────────
    if (['crypto-index', 'cryptoindex'].includes(command)) {
        await reply(S('⏳ Fetching Index...', []));
        try {
            const res = await axios.get(`${CG}/global`, { timeout: 15000 });
            const data = res.data?.data;
            return reply(S('🌐 Global Crypto Index', [
                `*Total Market Cap:* ${fmt(data.total_market_cap?.usd)}`,
                `*24h Volume:* ${fmt(data.total_volume?.usd)}`,
                `*BTC Dominance:* ${data.market_cap_percentage?.btc?.toFixed(2)}%`,
                `*ETH Dominance:* ${data.market_cap_percentage?.eth?.toFixed(2)}%`,
                `*Active Cryptos:* ${data.active_cryptocurrencies?.toLocaleString()}`,
                `*Markets:* ${data.markets?.toLocaleString()}`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }
};

eagleplug.help = ['crypto'];
eagleplug.tags = ['crypto'];
eagleplug.command = ['crypto-price', 'cryptoprice', 'price', 'top-crypto', 'topcrypto', 'crypto', 'crypto-convert', 'cryptoconvert', 'cconvert', 'crypto-news', 'cryptonews', 'crypto-index', 'cryptoindex'];
module.exports = eagleplug;
