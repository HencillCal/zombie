const path = require('path');
const fs = require('fs');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { prefix, conn, reply, command, text }) => {
    if (!text) return reply(S('🌐 Web Source Fetcher', [
        `*Usage:* ${prefix}${command} <url>`,
        `*Example:* ${prefix}${command} https://example.com`,
    ]));
    try {
        const res = await fetch(text);
        if (!res.ok) return reply(S('⚠️ Invalid URL', [`*URL:* ${text}`, `*Status:* ${res.status} ${res.statusText}`]));
        const html = await res.text();
        const filePath = path.join(__dirname, '../library/lib/html_dump.html');
        fs.writeFileSync(filePath, html);
        await conn.sendMessage(m.chat, {
            document: fs.readFileSync(filePath),
            mimetype: 'text/html',
            fileName: 'source.html',
            caption: S('🌐 Web Source', [`*URL:* ${text}`, `*Size:* ${(html.length / 1024).toFixed(2)} KB`]),
        }, { quoted: m });
        fs.unlinkSync(filePath);
    } catch (e) {
        reply(S('⚠️ Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['getweb'];
eagleplug.tags = ['scweb'];
eagleplug.command = ['gethtml'];
module.exports = eagleplug;
