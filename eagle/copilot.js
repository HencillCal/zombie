const { S } = require('../library/lib/style');

let eagleplug = async (m, { args, reply, sendBtn, command, prefix }) => {
    if (!args[0]) return reply(S('🤖 Copilot AI', [`*Usage:* ${prefix}${command} <your question>`]));
    try {
        const query = args.join(' ');
        const res = await fetch(`https://api.nekolabs.my.id/ai/copilot?text=${encodeURIComponent(query)}`);
        const data = await res.json();
        const answer = data?.result?.text || data?.result || 'No response received.';
        const body = `╭══〘 *🤖 Copilot AI* 〙═⊷\n┃❍ *Query:* ${query}\n┃❍ *Answer:* ${answer}\n╰══════════════════⊷`;
        return sendBtn('🤖 Copilot AI', body, [
            { id: `${prefix}ai ${query}`, text: '🤖 Try ZYNEX AI' },
            { id: `${prefix}gemini ${query}`, text: '✨ Try Gemini' },
            { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: '📢 Channel', url: 'https://t.me/Eagle1591' }) },
        ]);
    } catch (e) {
        return reply(S('⚠️ Copilot Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['copilot'];
eagleplug.command = ['copilot'];
eagleplug.tags = ['ai'];
module.exports = eagleplug;
