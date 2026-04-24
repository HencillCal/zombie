const axios = require('axios');
const dns = require('dns').promises;
const net = require('net');
const { S } = require('../library/lib/style');

const checkPort = (host, port, timeout = 3000) => new Promise(resolve => {
    const socket = new net.Socket();
    socket.setTimeout(timeout);
    socket.on('connect', () => { socket.destroy(); resolve(true); });
    socket.on('error', () => resolve(false));
    socket.on('timeout', () => { socket.destroy(); resolve(false); });
    socket.connect(port, host);
});

let eagleplug = async (m, { conn, reply, command, q, args, prefix, sender }) => {

    // ── iplookup / geoip ──────────────────────────────────────────────
    if (['iplookup', 'geoip'].includes(command)) {
        const ip = args[0] || q || '';
        if (!ip) return reply(S('🌐 IP Lookup', [`*Usage:* ${prefix}${command} <IP address or domain>`, `*Example:* ${prefix}iplookup 8.8.8.8`]));
        await reply(S('⏳ Looking up...', []));
        try {
            const res = await axios.get(`https://ipapi.co/${ip}/json/`, { timeout: 15000 });
            const d = res.data;
            if (d.error) throw new Error(d.reason || 'Lookup failed');
            return reply(S(`🌐 IP: ${d.ip}`, [
                `*Country:* ${d.country_name} ${d.country_flag || ''}`,
                `*Region:* ${d.region}`,
                `*City:* ${d.city}`,
                `*Timezone:* ${d.timezone}`,
                `*ISP:* ${d.org}`,
                `*ASN:* ${d.asn}`,
                `*Latitude:* ${d.latitude}`,
                `*Longitude:* ${d.longitude}`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Lookup Failed', [`*IP:* ${ip}`, `*Reason:* ${e.message}`]));
        }
    }

    // ── mylocation / myip ─────────────────────────────────────────────
    if (['mylocation', 'myip', 'serverip'].includes(command)) {
        await reply(S('⏳ Getting info...', []));
        try {
            const res = await axios.get('https://ipapi.co/json/', { timeout: 15000 });
            const d = res.data;
            return reply(S(`🌐 Server IP Info`, [
                `*IP:* ${d.ip}`,
                `*Country:* ${d.country_name}`,
                `*City:* ${d.city}`,
                `*ISP:* ${d.org}`,
                `*Timezone:* ${d.timezone}`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── dns / dnslookup / nslookup ────────────────────────────────────
    if (['dns', 'dnslookup', 'nslookup'].includes(command)) {
        const domain = args[0] || q;
        if (!domain) return reply(S('🔍 DNS Lookup', [`*Usage:* ${prefix}${command} <domain>`, `*Example:* ${prefix}dns google.com`]));
        await reply(S('⏳ Resolving DNS...', []));
        try {
            const [a, aaaa, mx, ns, txt] = await Promise.allSettled([
                dns.resolve4(domain).catch(() => []),
                dns.resolve6(domain).catch(() => []),
                dns.resolveMx(domain).catch(() => []),
                dns.resolveNs(domain).catch(() => []),
                dns.resolveTxt(domain).catch(() => []),
            ]);
            return reply(S(`🔍 DNS: ${domain}`, [
                `*A Records:* ${(a.value || []).join(', ') || 'None'}`,
                `*AAAA:* ${(aaaa.value || []).join(', ') || 'None'}`,
                `*MX:* ${(mx.value || []).map(r => `${r.exchange}(${r.priority})`).join(', ') || 'None'}`,
                `*NS:* ${(ns.value || []).join(', ') || 'None'}`,
                `*TXT:* ${(txt.value || []).flat().slice(0, 2).join(' ').slice(0, 200) || 'None'}`,
            ]));
        } catch (e) {
            return reply(S('⚠️ DNS Failed', [`*Domain:* ${domain}`, `*Reason:* ${e.message}`]));
        }
    }

    // ── portscan / portcheck ──────────────────────────────────────────
    if (['portscan', 'portcheck'].includes(command)) {
        const target = args[0] || q;
        if (!target) return reply(S('🔍 Port Scan', [`*Usage:* ${prefix}${command} <host>`, `*Example:* ${prefix}portscan google.com`]));
        await reply(S('⏳ Scanning Ports...', [`*Host:* ${target}`, `*Warning:* Scanning only common ports`]));
        const COMMON_PORTS = [21, 22, 23, 25, 53, 80, 110, 143, 443, 445, 3306, 3389, 5432, 8080, 8443];
        try {
            const results = await Promise.all(COMMON_PORTS.map(async (port) => {
                const open = await checkPort(target, port, 2000);
                return { port, open };
            }));
            const open = results.filter(r => r.open).map(r => r.port);
            const closed = results.filter(r => !r.open).map(r => r.port);
            return reply(S(`🔍 Port Scan: ${target}`, [
                `*Open Ports:* ${open.length ? open.join(', ') : 'None detected'}`,
                `*Closed:* ${closed.length} ports`,
                `*Scanned:* ${COMMON_PORTS.length} common ports`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── netping / netmenu ─────────────────────────────────────────────
    if (['netping', 'netmenu', 'networkmenu'].includes(command)) {
        if (command === 'netmenu' || command === 'networkmenu') {
            return reply(S('🌐 Network Menu', [
                `${prefix}iplookup <ip> — IP Geolocation`,
                `${prefix}dns <domain> — DNS Lookup`,
                `${prefix}portscan <host> — Port Scanner`,
                `${prefix}httpping <url> — HTTP Ping`,
                `${prefix}netping <host> — Network Ping`,
                `${prefix}mylocation — Server IP Info`,
            ]));
        }
        const host = args[0] || q;
        if (!host) return reply(S('🏓 Net Ping', [`*Usage:* ${prefix}netping <host or IP>`]));
        await reply(S('⏳ Pinging...', []));
        try {
            const start = Date.now();
            await axios.get(`https://${host}`, { timeout: 10000 }).catch(() => {});
            const ms = Date.now() - start;
            return reply(S(`🏓 Ping: ${host}`, [
                `*Response:* ${ms}ms`,
                `*Status:* ${ms < 200 ? '🟢 Fast' : ms < 500 ? '🟡 Normal' : '🔴 Slow'}`,
            ]));
        } catch (e) {
            return reply(S('🔴 Unreachable', [`*Host:* ${host}`, `*Reason:* ${e.message}`]));
        }
    }

    // ── httpping ──────────────────────────────────────────────────────
    if (command === 'httpping') {
        const url = args[0] || q;
        if (!url) return reply(S('🌐 HTTP Ping', [`*Usage:* ${prefix}httpping <url>`, `*Example:* ${prefix}httpping https://google.com`]));
        await reply(S('⏳ Checking...', []));
        try {
            const start = Date.now();
            const res = await axios.get(url.startsWith('http') ? url : `https://${url}`, { timeout: 15000, validateStatus: () => true });
            const ms = Date.now() - start;
            return reply(S(`🌐 HTTP Check: ${url}`, [
                `*Status Code:* ${res.status} ${res.status < 400 ? '✅' : '❌'}`,
                `*Response Time:* ${ms}ms`,
                `*Content-Type:* ${res.headers?.['content-type']?.split(';')[0] || 'Unknown'}`,
                `*Server:* ${res.headers?.['server'] || 'Unknown'}`,
            ]));
        } catch (e) {
            return reply(S('🔴 Failed', [`*URL:* ${url}`, `*Reason:* ${e.message}`]));
        }
    }
};

eagleplug.help = ['network'];
eagleplug.tags = ['network'];
eagleplug.command = ['iplookup', 'geoip', 'mylocation', 'myip', 'serverip', 'dns', 'dnslookup', 'nslookup', 'portscan', 'portcheck', 'netping', 'netmenu', 'networkmenu', 'httpping'];
module.exports = eagleplug;
