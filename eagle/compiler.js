const axios = require('axios');
const { S } = require('../library/lib/style');

const LANG_MAP = {
    'python': 'python3', 'py': 'python3',
    'js': 'nodejs', 'javascript': 'nodejs',
    'c++': 'cpp17', 'cpp': 'cpp17', 'compile-c': 'c',
};

let eagleplug = async (m, { conn, reply, command, q, prefix, quoted }) => {
    const lang = LANG_MAP[command];
    const code = q || (quoted ? (m.quoted?.text || m.quoted?.body || '') : '');

    if (!code) return reply(S(`💻 ${command.toUpperCase()} Compiler`, [
        `*Usage:* ${prefix}${command} <code>`,
        `*Example:* ${prefix}${command} print("Hello World")`,
        `*Languages:* Python, JS, C++`,
    ]));

    await reply(S(`⏳ Compiling ${command.toUpperCase()}...`, ['*Status:* Running code...']));

    try {
        const res = await axios.post('https://api.codex.jaagrav.in', { code, language: lang }, { timeout: 30000 });
        const output = res.data?.output || res.data?.stderr || 'No output';
        const error = res.data?.stderr;
        return reply(`╭══〘 *💻 ${command.toUpperCase()} OUTPUT* 〙═⊷\n┃❍ *Language:* ${lang}\n┃❍ *Status:* ${error && !output ? '❌ Error' : '✅ Success'}\n╰══════════════════\n\`\`\`\n${(output || error || 'No output').slice(0, 2000)}\n\`\`\``);
    } catch (e) {
        try {
            const r2 = await axios.post('https://apiskeith.top/tools/compiler', { code, lang }, { timeout: 30000 });
            const out = r2.data?.result || r2.data?.output || r2.data?.text;
            if (!out) throw new Error('No output');
            return reply(`╭══〘 *💻 ${command.toUpperCase()} OUTPUT* 〙═⊷\n╰══════════════════\n\`\`\`\n${out.slice(0, 2000)}\n\`\`\``);
        } catch {
            return reply(S('⚠️ Compile Error', [`*Language:* ${lang}`, `*Reason:* ${e.message}`, `*Tip:* Check your code syntax`]));
        }
    }
};

eagleplug.help = ['compiler'];
eagleplug.tags = ['tool'];
eagleplug.command = ['python', 'py', 'js', 'javascript', 'c++', 'cpp', 'compile-c'];
module.exports = eagleplug;
