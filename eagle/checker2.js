const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, q, args, prefix }) => {

    // ── ytmonetize / ytcheck ──────────────────────────────────────────
    if (['yt-monetize', 'ytmonetize', 'ytcheck'].includes(command)) {
        const url = q || args[0];
        if (!url || !url.includes('youtube')) return reply(S('🔍 YouTube Monetize Check', [
            `*Usage:* ${prefix}${command} <YouTube channel URL or ID>`,
            `*Example:* ${prefix}ytmonetize https://youtube.com/@channelname`,
        ]));
        await reply(S('⏳ Checking...', [`*Channel:* ${url}`]));
        try {
            const res = await axios.get('https://api.brokenvzn.de5.net/api/checker/ytmonetize', { params: { url }, timeout: 30000 });
            const data = res.data?.result || res.data;
            return reply(S('🔍 YouTube Monetize Check', [
                `*Channel:* ${data?.channel || url}`,
                `*Monetized:* ${data?.monetized ? '✅ Yes' : '❌ No'}`,
                `*Subscribers:* ${data?.subscribers || 'N/A'}`,
                `*Videos:* ${data?.videoCount || 'N/A'}`,
                `*Status:* ${data?.status || 'Checked'}`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Check Failed', [
                `*URL:* ${url}`,
                `*Note:* Cannot verify monetization — API may be unavailable`,
                `*Manual Check:* Visit YouTube Studio for the channel`,
            ]));
        }
    }

    // ── ai-detect / aidetect / detectai ───────────────────────────────
    if (['ai-detect', 'aidetect', 'detectai'].includes(command)) {
        const target = m.quoted?.text || q;
        if (!target) return reply(S('🤖 AI Detector', [
            `*Usage:* ${prefix}${command} <text>`,
            `*Or:* Reply to a message with ${prefix}${command}`,
            `*Detects:* Whether text was written by AI or human`,
        ]));
        await reply(S('⏳ Analyzing...', ['*Status:* Running AI detection...']));
        try {
            const res = await axios.post('https://api.brokenvzn.de5.net/api/checker/aidetect', { text: target }, { timeout: 30000 });
            const data = res.data?.result || res.data;
            const prob = data?.ai_probability || data?.probability || 0;
            const isAI = prob > 0.5;
            return reply(S('🤖 AI Detection Result', [
                `*Verdict:* ${isAI ? '🤖 Likely AI-Generated' : '👤 Likely Human-Written'}`,
                `*AI Probability:* ${(prob * 100).toFixed(1)}%`,
                `*Human Probability:* ${((1 - prob) * 100).toFixed(1)}%`,
                `*Confidence:* ${prob > 0.8 || prob < 0.2 ? 'High' : prob > 0.6 || prob < 0.4 ? 'Medium' : 'Low'}`,
            ]));
        } catch (e) {
            // Simple heuristic fallback
            const text = target;
            let aiScore = 0;
            const patterns = [/furthermore/gi, /additionally/gi, /in conclusion/gi, /it's worth noting/gi, /delve/gi, /comprehensive/gi, /leverage/gi, /utilize/gi];
            patterns.forEach(p => { if (p.test(text)) aiScore += 12; });
            const avgWordLen = text.split(' ').reduce((a, w) => a + w.length, 0) / text.split(' ').length;
            if (avgWordLen > 6) aiScore += 15;
            const sentences = text.split(/[.!?]+/).filter(Boolean).length;
            const words = text.split(' ').length;
            if (sentences > 0 && (words / sentences) > 20) aiScore += 10;
            aiScore = Math.min(95, Math.max(5, aiScore));
            return reply(S('🤖 AI Detection (Heuristic)', [
                `*Verdict:* ${aiScore > 50 ? '🤖 Likely AI-Generated' : '👤 Likely Human-Written'}`,
                `*AI Probability:* ~${aiScore}%`,
                `*Note:* Using pattern analysis (API unavailable)`,
            ]));
        }
    }

    // ── nsfwcheck / nsfw-check ────────────────────────────────────────
    if (['nsfwcheck', 'nsfw-check', 'checker'].includes(command)) {
        if (command === 'checker') {
            return reply(S('🔍 Checker Tools', [
                `${prefix}ytmonetize <url> — YouTube monetize check`,
                `${prefix}aidetect <text> — AI content detector`,
                `${prefix}nsfwcheck — Reply to image for NSFW check`,
            ]));
        }
        const quoted = m.quoted;
        const qMime = quoted ? ((quoted.msg || quoted).mimetype || '') : '';
        if (!quoted || !/image/.test(qMime)) return reply(S('🔞 NSFW Check', [
            `*Usage:* Reply to an image with ${prefix}${command}`,
            `*Detects:* Whether an image contains NSFW content`,
        ]));
        await reply(S('⏳ Analyzing Image...', ['*Status:* Checking for NSFW content...']));
        try {
            const media = await quoted.download();
            const base64 = media.toString('base64');
            const res = await axios.post('https://api.brokenvzn.de5.net/api/checker/nsfw', { image: base64 }, { timeout: 30000 });
            const data = res.data?.result || res.data;
            const isNSFW = data?.nsfw || data?.result === 'nsfw' || data?.probability > 0.5;
            const prob = data?.probability || data?.nsfw_probability || (isNSFW ? 0.85 : 0.1);
            return reply(S('🔞 NSFW Check Result', [
                `*Verdict:* ${isNSFW ? '🔞 NSFW Detected' : '✅ Safe Content'}`,
                `*NSFW Probability:* ${(prob * 100).toFixed(1)}%`,
                `*Safe Probability:* ${((1 - prob) * 100).toFixed(1)}%`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Check Failed', [`*Reason:* ${e.message}`, `*Tip:* API may be unavailable`]));
        }
    }
};

eagleplug.help = ['checker'];
eagleplug.tags = ['checker'];
eagleplug.command = ['yt-monetize', 'ytmonetize', 'ytcheck', 'ai-detect', 'aidetect', 'detectai', 'nsfwcheck', 'nsfw-check', 'checker'];
module.exports = eagleplug;
