const fetch = require('node-fetch');

const LANG_MAP = {
    'python': { language: 'python', version: '3.10.0', ext: 'py' },
    'py': { language: 'python', version: '3.10.0', ext: 'py' },
    'js': { language: 'javascript', version: '18.15.0', ext: 'js' },
    'javascript': { language: 'javascript', version: '18.15.0', ext: 'js' },
    'c': { language: 'c', version: '10.2.0', ext: 'c' },
    'compile-c': { language: 'c', version: '10.2.0', ext: 'c' },
    'c++': { language: 'c++', version: '10.2.0', ext: 'cpp' },
    'cpp': { language: 'c++', version: '10.2.0', ext: 'cpp' },
};

let eagleplug = async (m, { command, reply, text }) => {
    const lang = LANG_MAP[command.toLowerCase()];
    if (!lang) return reply('❌ Unknown language command.');

    if (!text) {
        return reply(
            `*Usage:* .${command} <code>\n\n*Example:*\n.${command} print("Hello World")`
        );
    }

    let code = text;
    if (code.startsWith('```') && code.endsWith('```')) {
        code = code.replace(/^```[a-z]*\n?/, '').replace(/```$/, '');
    }

    try {
        reply(`⏳ Running your ${lang.language} code...`);

        const res = await fetch('https://emkc.org/api/v2/piston/execute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                language: lang.language,
                version: lang.version,
                files: [{ name: `main.${lang.ext}`, content: code }],
            }),
        });

        const data = await res.json();
        const output = data?.run?.output || data?.compile?.stderr || 'No output.';
        const stderr = data?.run?.stderr || '';
        const stdout = data?.run?.stdout || '';

        let result = '';
        if (stdout) result += `📤 *Output:*\n\`\`\`\n${stdout}\n\`\`\`\n`;
        if (stderr) result += `⚠️ *Error:*\n\`\`\`\n${stderr}\n\`\`\`\n`;
        if (!stdout && !stderr) result = `\`\`\`\n${output}\n\`\`\``;

        reply(`🖥️ *${lang.language.toUpperCase()} Compiler*\n\n${result.trim()}`);
    } catch (e) {
        reply(`❌ Compiler error: ${e.message}`);
    }
};

eagleplug.command = ['python', 'py', 'compile-c', 'c++', 'cpp', 'js', 'javascript'];
eagleplug.tags = ['tool'];
eagleplug.help = ['python <code>', 'compile-c <code>', 'c++ <code>', 'js <code>'];

module.exports = eagleplug;
