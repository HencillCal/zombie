const axios = require('axios');

let eagleplug = async (m, { text, reply, sendBtn, prefix }) => {
    if (!text) return reply(`❌ Usage: .wiki <topic>\n> Example: .wiki Elon Musk`);

    await reply(`🔍 Searching Wikipedia for *${text}*...`);

    try {
        const searchRes = await axios.get('https://en.wikipedia.org/w/api.php', {
            params: {
                action: 'query',
                list: 'search',
                srsearch: text,
                format: 'json',
                srlimit: 1,
            },
            timeout: 10000,
        });

        const hits = searchRes.data?.query?.search;
        if (!hits?.length) return reply(`❌ No Wikipedia article found for: *${text}*`);

        const pageTitle = hits[0].title;

        const sumRes = await axios.get('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(pageTitle), {
            timeout: 10000,
        });

        const data = sumRes.data;
        const summary = data.extract?.slice(0, 900) || 'No summary available.';
        const wikiUrl = data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(pageTitle)}`;

        const body =
            `╭══〘 *📖 WIKIPEDIA* 〙═⊷\n` +
            `┃❍ *Topic:* ${data.title}\n` +
            `┃\n` +
            `${summary}${data.extract?.length > 900 ? '...' : ''}\n` +
            `┃\n` +
            `╰══════════════════⊷`;

        return sendBtn(`📖 ${data.title}`, body, [
            { id: wikiUrl, text: '🌐 Read Full Article' },
            { id: `${prefix}wiki ${text}`, text: '🔄 Search Again' },
        ], 'Wikipedia');
    } catch (e) {
        reply(`❌ Failed to fetch Wikipedia: ${e.message}`);
    }
};

eagleplug.command = ['wiki', 'wikipedia', 'wikisearch'];
eagleplug.tags = ['tool'];
eagleplug.help = ['wiki <topic>'];
module.exports = eagleplug;
