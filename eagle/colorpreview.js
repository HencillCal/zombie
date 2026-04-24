const axios = require('axios')

function hexToRgb(hex) {
    const clean = hex.replace('#', '')
    const full = clean.length === 3
        ? clean.split('').map(c => c + c).join('')
        : clean
    const num = parseInt(full, 16)
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 }
}

function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255
    const max = Math.max(r, g, b), min = Math.min(r, g, b)
    let h, s, l = (max + min) / 2
    if (max === min) { h = s = 0 }
    else {
        const d = max - min
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
            case g: h = ((b - r) / d + 2) / 6; break
            case b: h = ((r - g) / d + 4) / 6; break
        }
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

function colorName(hex) {
    // Basic named color matching
    const NAMED = {
        '#FF0000':'Red','#00FF00':'Green','#0000FF':'Blue','#FFFF00':'Yellow',
        '#FF00FF':'Magenta','#00FFFF':'Cyan','#FFFFFF':'White','#000000':'Black',
        '#FFA500':'Orange','#800080':'Purple','#FFC0CB':'Pink','#A52A2A':'Brown',
        '#808080':'Gray','#C0C0C0':'Silver','#FFD700':'Gold','#008000':'Dark Green',
    }
    return NAMED[hex.toUpperCase()] || null
}

let eagleplug = async (m, { conn, reply, text, prefix, command }) => {
    if (!text) return reply(
        `🎨 *Color Preview*\n\n` +
        `Usage: _${prefix}color <hex code>_\n\n` +
        `Examples:\n` +
        `_${prefix}color #FF5733_\n` +
        `_${prefix}color 1abc9c_`
    )

    let hex = text.trim().replace('#', '')
    if (!/^[0-9A-Fa-f]{3}$|^[0-9A-Fa-f]{6}$/.test(hex)) return reply('❌ Invalid hex code.\n\nExample: _#FF5733_ or _1abc9c_')

    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('')
    const fullHex = '#' + hex.toUpperCase()

    const { r, g, b } = hexToRgb(hex)
    const { h, s, l } = rgbToHsl(r, g, b)
    const name = colorName(fullHex)

    try {
        // Send a solid color preview image
        const imageUrl = `https://singlecolorimage.com/get/${hex}/400x200`

        const caption =
            `🎨 *Color Info*\n\n` +
            (name ? `🏷️ *Name:* ${name}\n` : '') +
            `🔢 *HEX:* ${fullHex}\n` +
            `🔴🟢🔵 *RGB:* rgb(${r}, ${g}, ${b})\n` +
            `🌈 *HSL:* hsl(${h}°, ${s}%, ${l}%)\n\n` +
            `_Tip: ${prefix}color #1abc9c_`

        await conn.sendMessage(m.chat, {
            image: { url: imageUrl },
            caption
        }, { quoted: m })
    } catch {
        // Fallback to text only if image fails
        reply(
            `🎨 *Color Info*\n\n` +
            (name ? `🏷️ *Name:* ${name}\n` : '') +
            `🔢 *HEX:* ${fullHex}\n` +
            `🔴🟢🔵 *RGB:* rgb(${r}, ${g}, ${b})\n` +
            `🌈 *HSL:* hsl(${h}°, ${s}%, ${l}%)`
        )
    }
}

eagleplug.command = ['color', 'colour', 'colorinfo', 'hex']
eagleplug.tags = ['tools']
eagleplug.help = ['color #FF5733']

module.exports = eagleplug
