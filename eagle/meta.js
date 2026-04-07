const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { text, reply, command, prefix }) => {
    if (!text) return reply(S('🤖 Meta AI', [`*Usage:* ${prefix}${command} <question>`]));
    try {
        const { data } = await axios.get('https://www.abella.icu/hika-ai?q=' + encodeURIComponent(text));
        const res = data?.data;
        if (!res?.answer) return reply(S('⚠️ Meta AI Error', ['*Reason:* No response from API.']));
        const lines = [`*Query:* ${text}`, `*Answer:* ${res.answer.trim()}`];
        if (res.references?.length) {
            const refs = res.references.slice(0, 3).map((v, i) => `${i + 1}. ${v.name} — ${v.url}`).join('\n');
            lines.push(`*Sources:*\n${refs}`);
        }
        return reply(S('🤖 Meta AI', lines));
    } catch (e) {
        return reply(S('⚠️ Meta AI Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['hika'];
eagleplug.tags = ['ai2'];
eagleplug.command = ['indo-ai', 'meta'];
module.exports = eagleplug;
