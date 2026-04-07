const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, sendBtn, text, prefix }) => {
    if (!text) return reply(S('🌤️ Weather', ['*Usage:* .weather <city name>']));
    try {
        const res = await fetch(`http://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(text)}&units=metric&appid=1ad47ec6172f19dfaf89eb3307f74785`);
        const data = await res.json();
        if (data.cod !== 200) return reply(S('⚠️ Weather Error', [`*Reason:* ${data.message || 'City not found'}`]));
        const sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString();
        const sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString();
        const body = `╭══〘 *🌤️ Weather* 〙═⊷\n┃❍ *City:* ${data.name}, ${data.sys.country}\n┃❍ *Temp:* ${data.main.temp}°C (feels ${data.main.feels_like}°C)\n┃❍ *Min/Max:* ${data.main.temp_min}°C / ${data.main.temp_max}°C\n┃❍ *Weather:* ${data.weather[0].description}\n┃❍ *Humidity:* ${data.main.humidity}%\n┃❍ *Wind:* ${data.wind.speed} m/s\n┃❍ *Cloudiness:* ${data.clouds.all}%\n┃❍ *Rain (1h):* ${data.rain ? data.rain['1h'] : 0} mm\n┃❍ *Sunrise:* ${sunrise}\n┃❍ *Sunset:* ${sunset}\n╰══════════════════⊷`;
        return sendBtn('🌤️ Weather', body, [
            { id: `${prefix}weather ${text}`, text: '🔄 Refresh' },
            { id: `${prefix}google weather ${text}`, text: '🔍 Search More' },
        ]);
    } catch (e) {
        return reply(S('⚠️ Weather Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['weather'];
eagleplug.tags = ['tool'];
eagleplug.command = ['weather'];
module.exports = eagleplug;
