const axios = require('axios');
const { S } = require('../library/lib/style');

const POPULAR_CURRENCIES = ['USD', 'EUR', 'GBP', 'KES', 'NGN', 'ZAR', 'GHS', 'UGX', 'TZS', 'ETB', 'JPY', 'CNY', 'INR', 'AED', 'SAR', 'CAD', 'AUD'];

let eagleplug = async (m, { conn, reply, command, q, args, prefix }) => {

    // ── currency / exchange ──────────────────────────────────────────
    if (['currency', 'exchange'].includes(command)) {
        if (!q || args.length < 3) return reply(
            S('💱 Currency Converter', [
                `*Usage:* ${prefix}${command} <amount> <from> <to>`,
                `*Example:* ${prefix}${command} 100 USD KES`,
                `*Example:* ${prefix}${command} 500 KES NGN`,
                '',
                `*Popular currencies:*`,
                POPULAR_CURRENCIES.join(' | '),
            ])
        );

        const amount = parseFloat(args[0]);
        const from   = args[1]?.toUpperCase();
        const to     = args[2]?.toUpperCase();

        if (isNaN(amount) || amount <= 0) return reply('❌ Invalid amount. Use a positive number.');
        if (!from || !to) return reply('❌ Provide both FROM and TO currencies. Example: 100 USD KES');

        await reply(S('⏳ Converting...', [`*${amount} ${from} → ${to}`]));

        try {
            const res = await axios.get(`https://api.frankfurter.app/latest?from=${from}&to=${to}`, { timeout: 15000 });
            const rate = res.data?.rates?.[to];
            if (!rate) throw new Error(`Unsupported currency pair: ${from}/${to}`);
            const converted = (amount * rate).toFixed(2);
            const date = res.data?.date;
            return reply(S('💱 Currency Conversion', [
                `*Amount:* ${amount.toLocaleString()} ${from}`,
                `*Result:* ${parseFloat(converted).toLocaleString()} ${to}`,
                `*Rate:* 1 ${from} = ${rate} ${to}`,
                `*Date:* ${date} (live rate)`,
            ]));
        } catch (e) {
            try {
                const res2 = await axios.get(`https://open.er-api.com/v6/latest/${from}`, { timeout: 15000 });
                const rate2 = res2.data?.rates?.[to];
                if (!rate2) throw new Error(`Unsupported: ${from}/${to}`);
                const converted2 = (amount * rate2).toFixed(2);
                return reply(S('💱 Currency Conversion', [
                    `*Amount:* ${amount.toLocaleString()} ${from}`,
                    `*Result:* ${parseFloat(converted2).toLocaleString()} ${to}`,
                    `*Rate:* 1 ${from} = ${rate2.toFixed(4)} ${to}`,
                ]));
            } catch (e2) {
                return reply(S('⚠️ Conversion Failed', [
                    `*Error:* ${e2.message}`,
                    `*Tip:* Use 3-letter ISO currency codes (USD, EUR, KES, NGN, ZAR)`,
                ]));
            }
        }
    }
};

eagleplug.command = ['currency', 'exchange'];
eagleplug.tags = ['utility'];
eagleplug.help = ['currency <amount> <from> <to>'];

module.exports = eagleplug;
