const dnsP = require('dns').promises;
const net = require('net');
const axios = require('axios');

const COMMON_PORTS = [21,22,23,25,53,80,110,143,443,445,3306,5432,6379,8080,8443,27017];
const PORT_NAMES = {21:'FTP',22:'SSH',23:'Telnet',25:'SMTP',53:'DNS',80:'HTTP',110:'POP3',143:'IMAP',443:'HTTPS',445:'SMB',3306:'MySQL',5432:'Postgres',6379:'Redis',8080:'HTTP-Alt',8443:'HTTPS-Alt',27017:'MongoDB'};

const checkPort = (host, port, timeout = 5000) => new Promise((resolve) => {
    const start = Date.now();
    const socket = net.createConnection({ host, port, timeout });
    socket.on('connect', () => { socket.destroy(); resolve({ open: true, ms: Date.now() - start }); });
    socket.on('timeout', () => { socket.destroy(); resolve({ open: false, ms: timeout, reason: 'timeout' }); });
    socket.on('error', (e) => resolve({ open: false, ms: Date.now() - start, reason: e.code || e.message }));
});

let eagleplug = async (m, { conn, args, reply, isOwner, command }) => {
    if (!isOwner) return reply(global.mess.owner);

    // ── DNS LOOKUP ──────────────────────────────────────────
    if (command === 'dns' || command === 'dnslookup' || command === 'nslookup') {
        const domain = args[0];
        if (!domain) return reply(
            `*🔍 DNS Lookup*\n\nUsage: \`pdns <domain>\`\nExample: \`pdns google.com\``
        );

        await conn.sendMessage(m.chat, { react: { text: '🔍', key: m.key } });

        const results = [];
        const tryResolve = async (type, fn) => {
            try { const r = await fn(); if (r?.length) results.push({ type, records: r }); } catch (_) {}
        };

        await Promise.all([
            tryResolve('A',     () => dnsP.resolve4(domain)),
            tryResolve('AAAA',  () => dnsP.resolve6(domain)),
            tryResolve('MX',    () => dnsP.resolveMx(domain).then(rs => rs.map(r => `${r.priority} ${r.exchange}`))),
            tryResolve('NS',    () => dnsP.resolveNs(domain)),
            tryResolve('TXT',   () => dnsP.resolveTxt(domain).then(rs => rs.map(r => r.join(' ')))),
            tryResolve('CNAME', () => dnsP.resolveCname(domain)),
            tryResolve('SOA',   () => dnsP.resolveSoa(domain).then(r => [`${r.nsname} (serial ${r.serial})`])),
        ]);

        if (!results.length) {
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
            return reply(`❌ No DNS records found for \`${domain}\`\n_Domain may not exist or is unreachable._`);
        }

        let msg = `╭══〘 *🔍 DNS LOOKUP* 〙═⊷\n┃❍ *Domain:* ${domain}\n┃\n`;
        for (const { type, records } of results) {
            msg += `┃ *${type}:*\n`;
            for (const r of records) msg += `┃   • ${r}\n`;
            msg += `┃\n`;
        }
        msg += `╰══════════════════⊷`;

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        return reply(msg);
    }

    // ── PORT SCAN ────────────────────────────────────────────
    if (command === 'portscan' || command === 'portcheck' || command === 'scanport') {
        const host = args[0];
        if (!host) return reply(
            `*🔌 Port Scanner*\n\nUsage:\n` +
            `• \`pportscan <host> <port>\` — check one port\n` +
            `• \`pportscan <host>\` — scan ${COMMON_PORTS.length} common ports\n\n` +
            `Example: \`pportscan 1.1.1.1 443\``
        );

        const specificPort = args[1] ? parseInt(args[1]) : null;
        if (specificPort && (specificPort < 1 || specificPort > 65535)) return reply('❌ Port must be between 1 and 65535.');

        const ports = specificPort ? [specificPort] : COMMON_PORTS;

        await conn.sendMessage(m.chat, { react: { text: '🔍', key: m.key } });
        if (ports.length > 1) reply(`🔍 Scanning ${ports.length} common ports on \`${host}\`... please wait ~10 seconds.`);

        const checks = await Promise.all(ports.map(p => checkPort(host, p, 6000).then(r => ({ port: p, ...r }))));
        const open = checks.filter(c => c.open);
        const closed = checks.filter(c => !c.open);

        let msg = `╭══〘 *🔌 PORT SCAN* 〙═⊷\n┃❍ *Host:* \`${host}\`\n┃❍ *Ports scanned:* ${ports.length}\n┃\n`;

        if (open.length) {
            msg += `┃ *🟢 Open (${open.length}):*\n`;
            for (const c of open) {
                const name = PORT_NAMES[c.port] ? ` [${PORT_NAMES[c.port]}]` : '';
                msg += `┃   ✅ :${c.port}${name} — ${c.ms}ms\n`;
            }
        }

        if (specificPort && closed.length) {
            msg += `┃\n┃ *🔴 Closed:*\n`;
            for (const c of closed) {
                const name = PORT_NAMES[c.port] ? ` [${PORT_NAMES[c.port]}]` : '';
                msg += `┃   ❌ :${c.port}${name} — ${c.reason || 'refused'}\n`;
            }
        } else if (!open.length) {
            msg += `┃ 🔴 All ${ports.length} common ports are closed/filtered.\n`;
        } else {
            msg += `┃\n┃ 🔴 ${closed.length} other ports closed/filtered.\n`;
        }

        msg += `╰══════════════════⊷`;

        await conn.sendMessage(m.chat, { react: { text: open.length ? '✅' : '🔴', key: m.key } });
        return reply(msg);
    }

    // ── HTTP PING ────────────────────────────────────────────
    if (command === 'netping' || command === 'httpcheck' || command === 'httpping') {
        let host = args[0];
        if (!host) return reply(
            `*📡 Net Ping*\n\nUsage: \`pnetping <host/url>\`\n` +
            `Example: \`pnetping google.com\``
        );

        if (!/^https?:\/\//i.test(host)) host = 'https://' + host;

        await conn.sendMessage(m.chat, { react: { text: '📡', key: m.key } });

        const ATTEMPTS = 3;
        const times = [];
        let status = null, statusText = null, lastError = null;

        for (let i = 0; i < ATTEMPTS; i++) {
            const start = Date.now();
            try {
                const res = await axios.get(host, { timeout: 8000, maxRedirects: 5, validateStatus: () => true });
                times.push(Date.now() - start);
                status = res.status;
                statusText = res.statusText || '';
            } catch (e) {
                lastError = e.message;
            }
        }

        if (!times.length) {
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
            return reply(`❌ *Host unreachable*\n${host}\n_Error: ${lastError}_`);
        }

        const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
        const min = Math.min(...times);
        const max = Math.max(...times);
        const quality = avg < 200 ? '🟢 Excellent' : avg < 500 ? '🟡 Good' : avg < 1500 ? '🟠 Fair' : '🔴 Poor';
        const statusIcon = status >= 200 && status < 400 ? '✅' : status >= 400 && status < 500 ? '⚠️' : '🔴';

        let msg = `╭══〘 *📡 NET PING* 〙═⊷\n`;
        msg += `┃❍ *Host:* ${host}\n`;
        msg += `┃❍ *HTTP Status:* ${statusIcon} ${status} ${statusText}\n`;
        msg += `┃❍ *Attempts:* ${times.length}/${ATTEMPTS}\n`;
        msg += `┃❍ *Avg latency:* ${avg}ms\n`;
        msg += `┃❍ *Min / Max:* ${min}ms / ${max}ms\n`;
        msg += `┃❍ *Connection:* ${quality}\n`;
        msg += `╰══════════════════⊷`;

        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        return reply(msg);
    }
};

eagleplug.command = ['dns', 'dnslookup', 'nslookup', 'portscan', 'portcheck', 'scanport', 'netping', 'httpcheck', 'httpping'];
eagleplug.tags = ['network'];
eagleplug.help = ['dns <domain>', 'portscan <host> [port]', 'netping <host>'];

module.exports = eagleplug;
