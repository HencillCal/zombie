const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { args, reply, command, prefix }) => {
    if (!args[0]) return reply(S('🤖 Copilot AI', [`*Usage:* ${prefix}${command} <your question>`]));
    try {
        const query = args.join(' ');
        const res = await fetch(`https://api.nekolabs.my.id/ai/copilot?text=${encodeURIComponent(query)}`);
        const data = await res.json();
        const answer = data?.result?.text || data?.result || 'No response received.';
        return reply(S('🤖 Copilot AI', [
            `*Query:* ${query}`,
            `*Answer:* ${answer}`,
        ]));
    } catch (e) {
        return reply(S('⚠️ Copilot Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['copilot'];
eagleplug.command = ['copilot'];
eagleplug.tags = ['ai'];
module.exports = eagleplug;
