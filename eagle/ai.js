const axios = require('axios');
const { S } = require('../library/lib/style');
const { pushAIHistory, clearAIHistory } = require('../library/lib/userdb');

const MODELS = {
    gpt:     { label: '🤖 ZYNEX AI',  url: 'https://apiskeith.top/ai/gpt' },
    gemini:  { label: '✨ Gemini AI',  url: 'https://apiskeith.top/ai/gemini' },
    copilot: { label: '🤖 Copilot',    url: 'https://api.nekolabs.my.id/ai/copilot', param: 'text' },
};

let eagleplug = async (m, { reply, sendBtn, text, command, prefix, sender }) => {
    if (command === 'clearai') {
        clearAIHistory(sender);
        return sendBtn('✅ AI History', '┃❍ *Action:* Chat history cleared!', [
            { id: `${prefix}ai`, text: '🤖 Start Chatting' },
        ]);
    }

    // Detect --model flag
    let modelKey = 'gpt';
    let query = text || '';
    const modelMatch = query.match(/^--model\s+(\w+)\s*/i);
    if (modelMatch) {
        const requested = modelMatch[1].toLowerCase();
        if (MODELS[requested]) modelKey = requested;
        query = query.slice(modelMatch[0].length).trim();
    }

    if (!query) return reply(S('🤖 ZYNEX AI', [
        `*Usage:* ${prefix}${command} <question>`,
        `*Switch model:* ${prefix}${command} --model gemini <question>`,
        `*Models:* gpt, gemini, copilot`,
        `*Tip:* Use ${prefix}clearai to reset history`,
    ]));

    const model = MODELS[modelKey];
    pushAIHistory(sender, 'user', query);

    try {
        const paramKey = model.param || 'q';
        const res = await axios.get(model.url, { params: { [paramKey]: query }, timeout: 30000 });
        const answer = res.data?.result?.text || res.data?.result || res.data?.response || 'Sorry, no response received.';
        pushAIHistory(sender, 'assistant', answer);

        const body = `╭══〘 *${model.label}* 〙═⊷\n┃❍ *Model:* ${modelKey.toUpperCase()}\n┃❍ *Query:* ${query}\n┃❍ *Answer:* ${answer}\n╰══════════════════⊷`;
        const otherBtns = Object.keys(MODELS)
            .filter(k => k !== modelKey)
            .map(k => ({ id: `${prefix}ai --model ${k} ${query}`, text: MODELS[k].label }));
        return sendBtn(model.label, body, [
            ...otherBtns,
            { id: `${prefix}clearai`, text: '🗑️ Clear History' },
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Channel', url: 'https://t.me/Eagle1591' }) },
        ]);
    } catch (e) {
        // Fallback to GPT if primary fails and it's not already GPT
        if (modelKey !== 'gpt') {
            try {
                const fallback = await axios.get(MODELS.gpt.url, { params: { q: query }, timeout: 30000 });
                const answer = fallback.data?.result || 'No response received.';
                pushAIHistory(sender, 'assistant', answer);
                const body = `╭══〘 *🤖 ZYNEX AI (Fallback)* 〙═⊷\n┃❍ *Query:* ${query}\n┃❍ *Note:* ${modelKey} unavailable, using GPT\n┃❍ *Answer:* ${answer}\n╰══════════════════⊷`;
                return sendBtn('🤖 ZYNEX AI', body, [
                    { id: `${prefix}clearai`, text: '🗑️ Clear History' },
                    { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Channel', url: 'https://t.me/Eagle1591' }) },
                ]);
            } catch (_) {}
        }
        return reply(S('⚠️ AI Error', [
            `*Model:* ${modelKey.toUpperCase()}`,
            `*Reason:* ${e.response ? `HTTP ${e.response.status} — API may be down` : e.message}`,
            `*Tip:* Try ${prefix}ai --model gemini <question>`,
        ]));
    }
};

eagleplug.help = ['ai'];
eagleplug.tags = ['ai'];
eagleplug.command = ['ai', 'gpt', 'zynex', 'chatgpt', 'bot', 'clearai'];
module.exports = eagleplug;
