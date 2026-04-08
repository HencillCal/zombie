const axios = require('axios');

let eagleplug = async (m, { args, reply }) => {
    try {
        if (!args[0]) return reply('provide a query')
        const { data } = await axios.get(`https://apiskeith.top/ai/gpt?q=${encodeURIComponent(args.join(' '))}`, { timeout: 30000 });
        if (data && data.status && data.result) {
            m.reply(data.result)
        } else {
            reply('❌ AI server is currently unavailable. Try again later.')
        }
    } catch (e) { m.reply(e.message) }
}

eagleplug.help = ['copilot']
eagleplug.command = ['copilot']
eagleplug.tags = ['ai']

module.exports = eagleplug;
