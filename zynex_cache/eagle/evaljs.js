const vm = require('vm');
const util = require('util');

let eagleplug = async (m, { conn, reply, text, isOwner }) => {
    if (!isOwner) return reply(global.mess.owner);
    if (!text) return reply(`*Usage:* .eval <javascript code>\n\n*Example:* .eval 2 + 2`);

    try {
        const context = vm.createContext({
            conn,
            m,
            reply,
            require,
            global,
            process,
            console,
            Buffer,
            setTimeout,
            clearTimeout,
            setInterval,
            clearInterval,
        });

        const wrapped = `(async () => { return (${text}) })()`;
        let result = await vm.runInContext(wrapped, context, { timeout: 10000 });

        if (typeof result !== 'string') result = util.inspect(result, { depth: 3 });
        reply(`✅ *Result:*\n\`\`\`\n${result}\n\`\`\``);
    } catch (e) {
        reply(`❌ *Error:*\n\`\`\`\n${e.message}\n\`\`\``);
    }
};

eagleplug.command = ['eval', 'evaluate'];
eagleplug.tags = ['owner'];
eagleplug.help = ['eval <code>'];

module.exports = eagleplug;
