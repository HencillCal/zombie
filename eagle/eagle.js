const axios = require('axios');
const FormData = require('form-data');

const sessions = new Map();

function getSession(userId) {
    if (!sessions.has(userId)) {
        sessions.set(userId, []);
    }
    return sessions.get(userId);
}

function addToSession(userId, role, content) {
    const history = getSession(userId);
    history.push({ role, content });
    if (history.length > 20) {
        history.splice(0, history.length - 20);
    }
}

function buildPrompt(userId, userMessage) {
    const history = getSession(userId);
    let parts = [];
    const recent = history.slice(-10);
    for (const msg of recent) {
        parts.push(`${msg.role === 'user' ? 'Human' : 'Eagle'}: ${msg.content.substring(0, 200)}`);
    }
    let context = parts.length > 0 ? parts.join('\n') + '\n' : '';
    const isOngoing = parts.length > 0;
    const identityBlock = isOngoing
        ? `[SYSTEM: You are Eagle AI by Lord Eagle. Do NOT re-introduce yourself. Do NOT greet again. Just continue the conversation naturally and directly. Never say you are Keith AI or mention Keithkeizzah.]`
        : `[SYSTEM: You are Eagle AI, created by Lord Eagle for the ZYNEX-MD WhatsApp bot. You are NOT Keith AI. Never mention Keithkeizzah. Be helpful, witty, and concise.]`;
    return `${identityBlock}\n${context}Human: ${userMessage}\nEagle:`;
}

let eagleplug = async (m, { conn, text, reply, prefix, command, quoted }) => {
    const hasImage = quoted && /image/.test(quoted.mimetype || '');
    const userText = text ? text.trim() : '';

    if (!userText && !hasImage) {
        return reply(
            `🦅 *Eagle AI — Interactive Assistant*\n\n` +
            `Talk to me naturally! I remember our conversation.\n\n` +
            `📝 *Usage:*\n` +
            `• ${prefix + command} <message> — Chat with me\n` +
            `• Reply to an image with ${prefix + command} <question> — I'll analyze it\n` +
            `• ${prefix + command} reset — Clear conversation history\n\n` +
            `_Try: ${prefix + command} Hey Eagle, what's the meaning of life?_`
        );
    }

    const userId = m.sender;

    if (userText.toLowerCase() === 'reset') {
        sessions.delete(userId);
        return reply('🦅 Conversation cleared! Start fresh anytime.');
    }

    await conn.sendMessage(m.chat, { react: { text: '🦅', key: m.key } });

    try {
        let aiResponse = '';

        if (hasImage) {
            const query = userText || 'What do you see in this image? Describe it in detail.';
            reply('🦅 Analyzing image...');

            const media = await conn.downloadMediaMessage(quoted);
            const form = new FormData();
            form.append('file', media, { filename: 'image.jpg', contentType: 'image/jpeg' });

            const upRes = await axios.post('https://tmpfiles.org/api/v1/upload', form, {
                headers: form.getHeaders(),
                timeout: 30000
            });

            if (upRes.data && upRes.data.data && upRes.data.data.url) {
                const imageUrl = upRes.data.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');

                const { data } = await axios.get(`https://api.brokenvzn.de5.net/api/ai/vision?q=${encodeURIComponent(query)}&url=${encodeURIComponent(imageUrl)}`, { timeout: 30000 });

                if (data && data.status && data.result) {
                    aiResponse = data.result;
                } else {
                    return reply('🦅 I couldn\'t analyze that image. Try again.');
                }
            } else {
                return reply('🦅 Failed to upload the image for analysis.');
            }

            addToSession(userId, 'user', `[Image] ${query}`);
        } else {
            const prompt = buildPrompt(userId, userText);

            const { data } = await axios.get(`https://api.brokenvzn.de5.net/api/ai/gpt?q=${encodeURIComponent(prompt)}`, { timeout: 30000 });

            if (data && data.status && data.result) {
                aiResponse = data.result;
            } else {
                const fallbackPrompt = `[You are Eagle AI created by Lord Eagle. Not Keith AI.] ${userText}`;
                const { data: fallback } = await axios.get(`https://api.brokenvzn.de5.net/api/ai/gpt?q=${encodeURIComponent(fallbackPrompt)}`, { timeout: 30000 });
                if (fallback && fallback.status && fallback.result) {
                    aiResponse = fallback.result;
                } else {
                    return reply('🦅 Could not get a response. Try again.');
                }
            }

            addToSession(userId, 'user', userText);
        }

        aiResponse = aiResponse.replace(/Keith AI/gi, 'Eagle AI').replace(/Keithkeizzah/gi, 'Lord Eagle').replace(/Keith/gi, 'Eagle');

        addToSession(userId, 'assistant', aiResponse);

        await conn.sendMessage(m.chat, {
            text: `🦅 *Eagle AI*\n━━━━━━━━━━━━━━━━━━━━━\n\n${aiResponse}\n\n━━━━━━━━━━━━━━━━━━━━━\n_Swipe this message to continue chatting_`,
        }, { quoted: m });

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });

    } catch (err) {
        console.error('Eagle AI error:', err.message);
        try {
            const catchPrompt = `[You are Eagle AI created by Lord Eagle. Not Keith AI.] ${userText || 'hello'}`;
            const { data } = await axios.get(`https://api.brokenvzn.de5.net/api/ai/gpt?q=${encodeURIComponent(catchPrompt)}`, { timeout: 15000 });
            if (data && data.status && data.result) {
                await conn.sendMessage(m.chat, {
                    text: `🦅 *Eagle AI*\n━━━━━━━━━━━━━━━━━━━━━\n\n${data.result}\n\n━━━━━━━━━━━━━━━━━━━━━`,
                }, { quoted: m });
                return;
            }
        } catch (e) {}
        reply('🦅 An error occurred. Please try again.');
    }
};

eagleplug.command = ['eagle'];
eagleplug.tags = ['ai'];
eagleplug.help = ['eagle <message>'];

module.exports = eagleplug;
