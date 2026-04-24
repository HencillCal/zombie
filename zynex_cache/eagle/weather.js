const fetch = require('node-fetch');

const weatherCode = (code) => {
    const map = {
        113: '☀️ Sunny', 116: '⛅ Partly Cloudy', 119: '☁️ Cloudy', 122: '☁️ Overcast',
        143: '🌫️ Mist', 176: '🌦️ Patchy Rain', 179: '🌨️ Patchy Snow',
        200: '⛈️ Thundery Outbreaks', 227: '🌨️ Blowing Snow', 230: '❄️ Blizzard',
        248: '🌫️ Fog', 260: '🌫️ Freezing Fog', 263: '🌧️ Light Drizzle', 266: '🌧️ Drizzle',
        281: '🌧️ Freezing Drizzle', 284: '🌧️ Heavy Freezing Drizzle',
        293: '🌧️ Light Rain', 296: '🌧️ Light Rain', 299: '🌧️ Moderate Rain',
        302: '🌧️ Moderate Rain', 305: '🌧️ Heavy Rain', 308: '🌧️ Heavy Rain',
        311: '🌧️ Light Freezing Rain', 314: '🌧️ Moderate Freezing Rain',
        317: '🌨️ Light Sleet', 320: '🌨️ Moderate Sleet',
        323: '❄️ Light Snow', 326: '❄️ Light Snow', 329: '❄️ Moderate Snow',
        332: '❄️ Moderate Snow', 335: '❄️ Heavy Snow', 338: '❄️ Heavy Snow',
        350: '🌨️ Ice Pellets', 353: '🌦️ Light Rain Shower', 356: '🌧️ Moderate Rain Shower',
        359: '🌧️ Torrential Rain', 362: '🌨️ Light Sleet Shower', 365: '🌨️ Moderate Sleet Shower',
        368: '❄️ Light Snow Shower', 371: '❄️ Moderate Snow Shower',
        374: '🌨️ Light Ice Pellet', 377: '🌨️ Moderate Ice Pellet',
        386: '⛈️ Light Rain Thunder', 389: '⛈️ Moderate Rain Thunder',
        392: '⛈️ Light Snow Thunder', 395: '⛈️ Moderate Snow Thunder',
    };
    return map[code] || '🌡️ Unknown';
};

let eagleplug = async (m, { reply, text }) => {
    if (!text) return reply(`*Usage:* .weather <location>\n\n*Example:* .weather Nairobi`);

    try {
        reply('⏳ Fetching weather data...');
        const res = await fetch(`https://wttr.in/${encodeURIComponent(text)}?format=j1`, {
            headers: { 'User-Agent': 'ZynexMD/2.0' }
        });

        if (!res.ok) throw new Error('Location not found.');
        const data = await res.json();

        const current = data.current_condition[0];
        const area = data.nearest_area[0];
        const city = area.areaName[0].value;
        const country = area.country[0].value;
        const temp_c = current.temp_C;
        const temp_f = current.temp_F;
        const feels_c = current.FeelsLikeC;
        const humidity = current.humidity;
        const wind_kmph = current.windspeedKmph;
        const wind_dir = current.winddir16Point;
        const visibility = current.visibility;
        const uv = current.uvIndex;
        const desc = current.weatherDesc[0].value;
        const code = parseInt(current.weatherCode);
        const emoji = weatherCode(code);

        const today = data.weather[0];
        const max_c = today.maxtempC;
        const min_c = today.mintempC;

        const msg =
            `${emoji} *Weather Report*\n` +
            `📍 *Location:* ${city}, ${country}\n\n` +
            `🌡️ *Temperature:* ${temp_c}°C / ${temp_f}°F\n` +
            `🤔 *Feels Like:* ${feels_c}°C\n` +
            `📋 *Condition:* ${desc}\n` +
            `⬆️ *Max:* ${max_c}°C | ⬇️ *Min:* ${min_c}°C\n\n` +
            `💧 *Humidity:* ${humidity}%\n` +
            `💨 *Wind:* ${wind_kmph} km/h ${wind_dir}\n` +
            `👁️ *Visibility:* ${visibility} km\n` +
            `☀️ *UV Index:* ${uv}`;

        reply(msg);
    } catch (e) {
        reply(`❌ Could not fetch weather: ${e.message}`);
    }
};

eagleplug.command = ['weather', 'wthr'];
eagleplug.tags = ['tool'];
eagleplug.help = ['weather <location>'];

module.exports = eagleplug;
