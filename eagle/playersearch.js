const axios = require('axios');

let eagleplug = async (m, { conn, text, reply, prefix, command }) => {
    if (!text) return reply(`⚽ *Player Search*\n\nSearch for any football player's info.\n\n📝 Usage: ${prefix + command} <player name>\nExample: ${prefix + command} messi`);

    try {
        await conn.sendMessage(m.chat, { react: { text: '⚽', key: m.key } });

        const { data } = await axios.get(`https://api.brokenvzn.de5.net/api/sports/player?q=${encodeURIComponent(text)}`, { timeout: 15000 });

        if (!data || !data.status || !data.result || data.result.length === 0) {
            return reply(`❌ No player found for "${text}". Try a different name.`);
        }

        const player = data.result[0];

        let msg = `⚽ *PLAYER INFO*\n━━━━━━━━━━━━━━━━━━━━━\n\n`;
        msg += `👤 *Name:* ${player.name}\n`;
        msg += `🏟️ *Team:* ${player.team}\n`;
        msg += `⚽ *Sport:* ${player.sport}\n`;
        msg += `🌍 *Nationality:* ${player.nationality}\n`;
        msg += `📅 *Birth Date:* ${player.birthDate}\n`;
        msg += `🎯 *Position:* ${player.position}\n`;
        msg += `📊 *Status:* ${player.status}\n`;
        msg += `👤 *Gender:* ${player.gender}\n`;
        msg += `\n━━━━━━━━━━━━━━━━━━━━━`;

        if (data.result.length > 1) {
            msg += `\n\n📋 *Other results:*\n`;
            const others = data.result.slice(1, 5);
            others.forEach((p, i) => {
                msg += `${i + 1}. ${p.name} - ${p.team} (${p.nationality})\n`;
            });
        }

        if (player.thumbnail) {
            await conn.sendMessage(m.chat, {
                image: { url: player.thumbnail },
                caption: msg
            }, { quoted: m });
        } else {
            await reply(msg);
        }

    } catch (err) {
        reply('❌ Failed to search player: ' + err.message);
    }
};

eagleplug.command = ['player', 'playersearch', 'footballer'];
eagleplug.tags = ['tools'];
eagleplug.help = ['player <name>', 'playersearch <name>'];

module.exports = eagleplug;
