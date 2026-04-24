const axios = require('axios');

const lookup = async (target) => {
    const url = `http://ip-api.com/json/${encodeURIComponent(target)}?fields=status,message,country,countryCode,regionName,city,zip,lat,lon,timezone,isp,org,as,query,mobile,proxy,hosting`;
    const { data } = await axios.get(url, { timeout: 8000 });
    return data;
};

const flag = (code) => {
    if (!code || code.length !== 2) return '🌍';
    return [...code.toUpperCase()].map(c => String.fromCodePoint(0x1F1E6 - 65 + c.charCodeAt(0))).join('');
};

const formatResult = (d) => {
    const f = flag(d.countryCode);
    const tags = [
        d.proxy && '🛡️ Proxy/VPN',
        d.hosting && '🏢 Datacenter/Hosting',
        d.mobile && '📱 Mobile Network',
    ].filter(Boolean).join('  ');

    return (
        `╭══〘 *🌐 IP LOCATION LOOKUP* 〙═⊷\n` +
        `┃❍ *IP:* \`${d.query}\`\n` +
        `┃❍ *Country:* ${f} ${d.country} (${d.countryCode})\n` +
        `┃❍ *Region:* ${d.regionName}\n` +
        `┃❍ *City:* ${d.city}${d.zip ? ` (${d.zip})` : ''}\n` +
        `┃❍ *Coordinates:* ${d.lat}, ${d.lon}\n` +
        `┃❍ *Timezone:* ${d.timezone}\n` +
        `┃❍ *ISP:* ${d.isp}\n` +
        `┃❍ *Org:* ${d.org}\n` +
        `┃❍ *ASN:* ${d.as}\n` +
        (tags ? `┃❍ *Flags:* ${tags}\n` : '') +
        `╰══════════════════⊷\n` +
        `📍 https://maps.google.com/?q=${d.lat},${d.lon}`
    );
};

let eagleplug = async (m, { conn, args, reply, isOwner }) => {
    if (!isOwner) return reply(global.mess.owner);

    const cmd = m.body?.trim().split(/\s+/)[0]?.replace(/^p/i, '').toLowerCase();

    // --- mylocation: show bot server's IP ---
    if (cmd === 'mylocation' || cmd === 'myip' || cmd === 'serverip') {
        await conn.sendMessage(m.chat, { react: { text: '🔍', key: m.key } });
        try {
            const d = await lookup('');
            if (d.status !== 'success') return reply(`❌ Lookup failed: ${d.message || 'Unknown error'}`);
            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
            return reply(formatResult(d));
        } catch (e) {
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
            return reply(`❌ Error: ${e.message}`);
        }
    }

    // --- location <ip or domain> ---
    const target = args[0];
    if (!target) {
        return reply(
            `*🌐 Location Lookup*\n\n` +
            `Usage:\n` +
            `• \`plocation <ip>\` — lookup any IP address\n` +
            `• \`plocation <domain>\` — lookup a domain's IP\n` +
            `• \`pmylocation\` — lookup the bot server's IP\n\n` +
            `_Example: \`plocation 8.8.8.8\`_`
        );
    }

    await conn.sendMessage(m.chat, { react: { text: '🔍', key: m.key } });

    try {
        const d = await lookup(target);
        if (d.status !== 'success') {
            await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
            return reply(`❌ Lookup failed: ${d.message || 'Invalid IP or domain'}`);
        }
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        reply(formatResult(d));

        // Also send the pin-drop location card
        await conn.sendMessage(m.chat, {
            location: { degreesLatitude: d.lat, degreesLongitude: d.lon }
        }, { quoted: m });

    } catch (e) {
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
        reply(`❌ Error: ${e.message}`);
    }
};

eagleplug.command = ['location', 'iplookup', 'geoip', 'mylocation', 'myip', 'serverip'];
eagleplug.tags = ['tools'];
eagleplug.help = ['location <ip/domain>', 'mylocation'];

module.exports = eagleplug;
