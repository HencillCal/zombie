const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, q, args, prefix }) => {

    // ── imgsearch ────────────────────────────────────────────────────
    if (command === 'imgsearch') {
        if (!q) return reply(S('🖼️ Image Search', [`*Usage:* ${prefix}imgsearch <query>`]));
        await reply(S('⏳ Searching Images...', [`*Query:* ${q}`]));
        try {
            const res = await axios.get(`https://api.qwant.com/v3/search/images?q=${encodeURIComponent(q)}&count=5&locale=en_US&safesearch=1`, {
                timeout: 15000, headers: { 'User-Agent': 'Mozilla/5.0' }
            });
            const results = res.data?.data?.result?.items;
            if (!results?.length) throw new Error('No results');
            let msg = `╭══〘 *🖼️ IMAGE SEARCH* 〙═⊷\n┃❍ *Query:* ${q}\n┃\n`;
            results.slice(0, 5).forEach((img, i) => {
                msg += `┃❍ *${i + 1}.* ${img.title?.slice(0, 60) || 'No title'}\n┃   🔗 ${img.url}\n`;
            });
            msg += `╰══════════════════⊷`;
            const firstImg = results[0]?.media || results[0]?.url;
            if (firstImg) return conn.sendMessage(m.chat, { image: { url: firstImg }, caption: msg }, { quoted: m });
            return reply(msg);
        } catch (e) {
            return reply(S('🖼️ Image Search', [
                `*Query:* ${q}`,
                `🔗 https://www.google.com/search?q=${encodeURIComponent(q)}&tbm=isch`,
                `🔗 https://www.bing.com/images/search?q=${encodeURIComponent(q)}`,
            ]));
        }
    }

    // ── bingsearch ───────────────────────────────────────────────────
    if (command === 'bingsearch') {
        if (!q) return reply(S('🔍 Bing Search', [`*Usage:* ${prefix}bingsearch <query>`]));
        await reply(S('⏳ Searching...', [`*Query:* ${q}`]));
        try {
            const res = await axios.get(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_redirect=1`, { timeout: 15000 });
            const d = res.data;
            let msg = `╭══〘 *🔍 BING SEARCH* 〙═⊷\n┃❍ *Query:* ${q}\n┃\n`;
            if (d.Abstract) msg += `┃❍ *Summary:* ${d.Abstract.slice(0, 300)}\n┃\n`;
            if (d.RelatedTopics?.length) {
                d.RelatedTopics.slice(0, 5).forEach((t, i) => {
                    if (t.Text) msg += `┃❍ *${i + 1}.* ${t.Text.slice(0, 100)}\n┃   🔗 ${t.FirstURL || ''}\n`;
                });
            }
            msg += `┃\n┃❍ *More:* https://www.bing.com/search?q=${encodeURIComponent(q)}\n╰══════════════════⊷`;
            return reply(msg);
        } catch {
            return reply(S('🔍 Bing Search', [`🔗 https://www.bing.com/search?q=${encodeURIComponent(q)}`]));
        }
    }

    // ── bravesearch ──────────────────────────────────────────────────
    if (command === 'bravesearch') {
        if (!q) return reply(S('🦁 Brave Search', [`*Usage:* ${prefix}bravesearch <query>`]));
        return reply(S('🦁 Brave Search', [
            `*Query:* ${q}`,
            `🔗 https://search.brave.com/search?q=${encodeURIComponent(q)}`,
            `_Brave Search respects your privacy_`,
        ]));
    }

    // ── tgsearch ─────────────────────────────────────────────────────
    if (command === 'tgsearch') {
        if (!q) return reply(S('✈️ Telegram Search', [`*Usage:* ${prefix}tgsearch <topic or channel name>`]));
        return reply(S('✈️ Telegram Search', [
            `*Query:* ${q}`,
            `🔗 https://t.me/s/${q.replace(/\s+/g, '')}`,
            `🔗 https://xtelegram.net/search?q=${encodeURIComponent(q)}`,
            `🔗 https://tgsearch.me/?q=${encodeURIComponent(q)}`,
        ]));
    }

    // ── wagroupsearch ────────────────────────────────────────────────
    if (command === 'wagroupsearch') {
        if (!q) return reply(S('🟢 WhatsApp Group Search', [`*Usage:* ${prefix}wagroupsearch <topic>`]));
        return reply(S('🟢 WhatsApp Group Search', [
            `*Query:* ${q}`,
            `🔗 https://www.whatsappgrouplink.org/?s=${encodeURIComponent(q)}`,
            `🔗 https://chat.whatsapp.com/search?q=${encodeURIComponent(q)}`,
        ]));
    }

    // ── apksearch ────────────────────────────────────────────────────
    if (command === 'apksearch') {
        if (!q) return reply(S('📦 APK Search', [`*Usage:* ${prefix}apksearch <app name>`]));
        await reply(S('⏳ Searching APK...', [`*App:* ${q}`]));
        try {
            const res = await axios.get(`https://api.brokenvzn.de5.net/api/apk/search?q=${encodeURIComponent(q)}`, { timeout: 15000 });
            const data = res.data?.result;
            if (!data) throw new Error('not found');
            return reply(S(`📦 ${data.name || q}`, [
                `*Version:* ${data.version || 'N/A'}`,
                `*Size:* ${data.size || 'N/A'}`,
                `*Downloads:* ${data.downloads || 'N/A'}`,
                `*Download:* ${data.download || data.url || 'N/A'}`,
            ]));
        } catch {
            return reply(S('📦 APK Search', [
                `*App:* ${q}`,
                `🔗 APKPure: https://apkpure.com/search?q=${encodeURIComponent(q)}`,
                `🔗 APKMirror: https://www.apkmirror.com/?s=${encodeURIComponent(q)}`,
                `🔗 Uptodown: https://en.uptodown.com/android/search/${encodeURIComponent(q)}`,
            ]));
        }
    }

    // ── ttstory / ttuserpost ─────────────────────────────────────────
    if (['ttstory', 'ttuserpost'].includes(command)) {
        if (!q) return reply(S('🎵 TikTok User', [`*Usage:* ${prefix}${command} <@username>`]));
        const user = q.replace('@', '');
        return reply(S('🎵 TikTok User', [
            `*User:* @${user}`,
            `🔗 https://www.tiktok.com/@${user}`,
            `_Visit profile to view stories and posts_`,
        ]));
    }

    // ── instauser ────────────────────────────────────────────────────
    if (command === 'instauser') {
        if (!q) return reply(S('📸 Instagram User', [`*Usage:* ${prefix}instauser <username>`]));
        const user = q.replace('@', '');
        await reply(S('⏳ Looking up...', [`*User:* @${user}`]));
        try {
            const res = await axios.get(`https://api.brokenvzn.de5.net/api/social/instagram?q=${encodeURIComponent(user)}`, { timeout: 15000 });
            const d = res.data?.result;
            if (!d) throw new Error('not found');
            return reply(S(`📸 @${user}`, [
                `*Name:* ${d.full_name || 'N/A'}`,
                `*Bio:* ${d.biography?.slice(0, 100) || 'N/A'}`,
                `*Followers:* ${d.follower_count?.toLocaleString() || 'N/A'}`,
                `*Following:* ${d.following_count?.toLocaleString() || 'N/A'}`,
                `*Posts:* ${d.media_count || 'N/A'}`,
                `*Private:* ${d.is_private ? 'Yes' : 'No'}`,
                `🔗 https://instagram.com/${user}`,
            ]));
        } catch {
            return reply(S('📸 Instagram User', [
                `*Username:* @${user}`,
                `🔗 https://www.instagram.com/${user}`,
            ]));
        }
    }

    // ── tweetssearch / tweetposts ────────────────────────────────────
    if (['tweetssearch', 'tweetposts'].includes(command)) {
        if (!q) return reply(S('🐦 Twitter/X Search', [`*Usage:* ${prefix}${command} <query or @user>`]));
        const query = q.startsWith('@') ? `from:${q.slice(1)}` : q;
        return reply(S('🐦 Twitter/X Search', [
            `*Query:* ${q}`,
            `🔗 https://twitter.com/search?q=${encodeURIComponent(query)}`,
            `🔗 https://x.com/search?q=${encodeURIComponent(query)}`,
            `🔗 https://nitter.net/search?q=${encodeURIComponent(query)}`,
        ]));
    }

    // ── stickerpack / tgstickerpack ──────────────────────────────────
    if (['stickerpack', 'tgstickerpack'].includes(command)) {
        if (!q) return reply(S('😄 Sticker Pack Search', [`*Usage:* ${prefix}${command} <name>`]));
        return reply(S('😄 Sticker Pack Search', [
            `*Query:* ${q}`,
            `🔗 WA Stickers: https://www.whatsappstickers.net/search/${encodeURIComponent(q)}`,
            `🔗 Telegram: https://t.me/addstickers/${q.replace(/\s+/g, '_')}`,
            `🔗 TG Search: https://combot.org/telegram/stickers?q=${encodeURIComponent(q)}`,
        ]));
    }
};

eagleplug.command = ['imgsearch', 'bingsearch', 'bravesearch', 'tgsearch', 'wagroupsearch', 'apksearch', 'ttstory', 'ttuserpost', 'instauser', 'tweetssearch', 'tweetposts', 'stickerpack', 'tgstickerpack'];
eagleplug.tags = ['search'];
eagleplug.help = ['imgsearch <q>', 'bingsearch <q>', 'apksearch <app>', 'instauser <@user>', 'tweetssearch <q>'];

module.exports = eagleplug;
