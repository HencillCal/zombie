const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, q, args, prefix }) => {

    // ── fruit ────────────────────────────────────────────────────────
    if (command === 'fruit') {
        const name = q || args[0];
        if (!name) return reply(S('🍎 Fruit Info', [`*Usage:* ${prefix}fruit <name>`, `*Example:* ${prefix}fruit mango`]));
        await reply(S('⏳ Looking up...', [`*Fruit:* ${name}`]));
        try {
            const res = await axios.get(`https://www.fruityvice.com/api/fruit/${encodeURIComponent(name.toLowerCase())}`, { timeout: 15000 });
            const d = res.data;
            return reply(S(`🍎 ${d.name}`, [
                `*Family:* ${d.family || 'N/A'}`,
                `*Genus:* ${d.genus || 'N/A'}`,
                `*Order:* ${d.order || 'N/A'}`,
                `*Calories:* ${d.nutritions?.calories || 'N/A'} kcal`,
                `*Carbs:* ${d.nutritions?.carbohydrates || 'N/A'}g`,
                `*Protein:* ${d.nutritions?.protein || 'N/A'}g`,
                `*Fat:* ${d.nutritions?.fat || 'N/A'}g`,
                `*Sugar:* ${d.nutritions?.sugar || 'N/A'}g`,
            ]));
        } catch {
            return reply(S('❌ Not Found', [`*Fruit:* ${name}`, 'No data found. Try: mango, apple, banana, grape']));
        }
    }

    // ── randompoem ───────────────────────────────────────────────────
    if (command === 'randompoem') {
        await reply(S('📜 Loading Poem...', []));
        try {
            const res = await axios.get('https://poetrydb.org/random', { timeout: 15000 });
            const poem = Array.isArray(res.data) ? res.data[0] : res.data;
            const lines = poem.lines?.slice(0, 12).join('\n') || 'No content';
            return reply(
                `╭══〘 *📜 RANDOM POEM* 〙═⊷\n` +
                `┃❍ *Title:* ${poem.title}\n` +
                `┃❍ *Author:* ${poem.author}\n` +
                `┃❍ *Lines:* ${poem.linecount}\n` +
                `┃\n${lines.split('\n').map(l => `┃  ${l}`).join('\n')}\n` +
                (poem.lines?.length > 12 ? `┃  _(${poem.lines.length - 12} more lines...)_\n` : '') +
                `╰══════════════════⊷`
            );
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── grammarcheck ─────────────────────────────────────────────────
    if (command === 'grammarcheck') {
        const text = q || m.quoted?.text;
        if (!text) return reply(S('📝 Grammar Check', [`*Usage:* ${prefix}grammarcheck <text>`, `*Or:* Reply to a message`]));
        await reply(S('⏳ Checking Grammar...', []));
        try {
            const res = await axios.post('https://api.languagetool.org/v2/check',
                new URLSearchParams({ text, language: 'en-US', enabledOnly: 'false' }),
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 20000 }
            );
            const matches = res.data?.matches || [];
            if (!matches.length) return reply(S('✅ Grammar Check', [`*Text:* ${text.slice(0, 100)}`, '*Result:* No errors found! ✅']));
            const issues = matches.slice(0, 5).map((m, i) => {
                const fix = m.replacements?.[0]?.value || 'N/A';
                return `*${i + 1}.* ${m.message} → _${fix}_`;
            });
            return reply(S('📝 Grammar Issues Found', [
                `*Total Errors:* ${matches.length}`,
                `*Text:* ${text.slice(0, 80)}...`,
                '', ...issues
            ]));
        } catch (e) {
            return reply(S('⚠️ Check Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── chemistry ────────────────────────────────────────────────────
    if (command === 'chemistry') {
        if (!q) return reply(S('⚗️ Chemistry', [`*Usage:* ${prefix}chemistry <element or compound>`, `*Example:* ${prefix}chemistry water`]));
        await reply(S('⏳ Looking up...', [`*Query:* ${q}`]));
        try {
            const res = await axios.get(`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(q)}/property/IUPACName,MolecularFormula,MolecularWeight,InChIKey/JSON`, { timeout: 15000 });
            const props = res.data?.PropertyTable?.Properties?.[0];
            if (!props) throw new Error('Not found');
            return reply(S(`⚗️ ${q.toUpperCase()}`, [
                `*IUPAC Name:* ${props.IUPACName || 'N/A'}`,
                `*Formula:* ${props.MolecularFormula || 'N/A'}`,
                `*Molar Mass:* ${props.MolecularWeight || 'N/A'} g/mol`,
                `*InChIKey:* ${props.InChIKey || 'N/A'}`,
                `*CID:* ${props.CID}`,
                `🔗 https://pubchem.ncbi.nlm.nih.gov/compound/${props.CID}`,
            ]));
        } catch {
            return reply(S('❌ Not Found', [`*Query:* ${q}`, 'Try: water, ethanol, caffeine, aspirin']));
        }
    }

    // ── booksearch ───────────────────────────────────────────────────
    if (command === 'booksearch') {
        if (!q) return reply(S('📚 Book Search', [`*Usage:* ${prefix}booksearch <title or author>`, `*Example:* ${prefix}booksearch harry potter`]));
        await reply(S('⏳ Searching Books...', [`*Query:* ${q}`]));
        try {
            const res = await axios.get(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=5`, { timeout: 15000 });
            const books = res.data?.docs;
            if (!books?.length) return reply(S('❌ No Books Found', [`*Query:* ${q}`]));
            let msg = `╭══〘 *📚 BOOK SEARCH* 〙═⊷\n┃❍ *Query:* ${q}\n┃\n`;
            books.slice(0, 5).forEach((b, i) => {
                msg += `┃❍ *${i + 1}. ${b.title}*\n`;
                msg += `┃   👤 ${(b.author_name || ['Unknown']).slice(0, 2).join(', ')}\n`;
                msg += `┃   📅 ${b.first_publish_year || 'N/A'} | 📄 ${b.number_of_pages_median || '?'} pages\n┃\n`;
            });
            msg += `╰══════════════════⊷`;
            return reply(msg);
        } catch (e) {
            return reply(S('⚠️ Search Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── kcse ─────────────────────────────────────────────────────────
    if (command === 'kcse') {
        const subject = q?.toLowerCase() || '';
        await reply(S('⏳ Searching KCSE...', []));
        try {
            const res = await axios.get(`https://api.brokenvzn.de5.net/api/search/kcse?q=${encodeURIComponent(q || 'math')}`, { timeout: 15000 });
            const data = res.data?.result || res.data;
            if (!data) throw new Error('no data');
            return reply(S('📚 KCSE Results', [
                typeof data === 'string' ? data : JSON.stringify(data).slice(0, 500)
            ]));
        } catch {
            const tips = {
                math: '📐 *KCSE Math Tips*\n• Focus on Paper 1 & 2 past papers\n• Practice: Algebra, Calculus, Statistics\n• KCSE 2024 Math: Mean score 28/100\n• 🔗 https://knec.ac.ke',
                english: '📖 *KCSE English Tips*\n• Essay & Summary writing are key\n• Reading comprehension practice daily\n• Oral & Listening skills count\n• 🔗 https://knec.ac.ke',
                biology: '🧬 *KCSE Biology Tips*\n• Diagrams are very important\n• Focus on Ecology, Genetics, Nutrition\n• KCSE 2024 Biology: Mean 44/100\n• 🔗 https://knec.ac.ke',
            };
            const tip = tips[subject] || `📚 *KCSE Resources*\n• Visit: https://knec.ac.ke for past papers\n• 📅 KCSE usually sits in October/November\n• Subjects: Math, English, Kiswahili, Biology, Chemistry, Physics, History, Geography\n\n*Usage:* ${prefix}kcse <subject>`;
            return reply(tip);
        }
    }
};

eagleplug.command = ['fruit', 'randompoem', 'grammarcheck', 'chemistry', 'booksearch', 'kcse'];
eagleplug.tags = ['education'];
eagleplug.help = ['fruit <name>', 'randompoem', 'grammarcheck <text>', 'chemistry <name>', 'booksearch <title>', 'kcse <subject>'];

module.exports = eagleplug;
