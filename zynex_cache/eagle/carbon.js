const fetch = require('node-fetch');

let eagleplug = async (m, { reply, text, args }) => {
    if (!text) return reply(`*Usage:* .carbon <code>\n\n*Example:*\n.carbon console.log("Hello World")`);

    const language = args[0]?.startsWith('lang:') ? args[0].replace('lang:', '') : 'auto';
    const code = language !== 'auto' ? text.replace(/^lang:\S+\s*/, '') : text;

    try {
        reply('⏳ Generating carbon code image...');
        const body = {
            code,
            backgroundColor: '#1a1a2e',
            dropShadow: true,
            dropShadowBlurRadius: '68px',
            dropShadowOffsetY: '20px',
            exportSize: '2x',
            fontFamily: 'Fira Code',
            fontSize: '14px',
            language: language === 'auto' ? undefined : language,
            lineNumbers: false,
            paddingHorizontal: '56px',
            paddingVertical: '56px',
            theme: 'one-dark',
            windowTheme: 'none',
            windowControls: true,
        };

        const res = await fetch('https://carbonara.solopov.dev/api/cook', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        if (!res.ok) throw new Error(`API error: ${res.status}`);
        const buffer = await res.buffer();

        await m.client.sendMessage(m.chat, {
            image: buffer,
            caption: `✅ *Carbon Code Image*\n\n_Generated with Zynex MD_`,
        }, { quoted: m });
    } catch (e) {
        reply(`❌ Failed to generate carbon image: ${e.message}`);
    }
};

eagleplug.command = ['carbon'];
eagleplug.tags = ['tool'];
eagleplug.help = ['carbon <code>'];

module.exports = eagleplug;
