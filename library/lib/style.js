const S = (title, items) => {
    const lines = (Array.isArray(items) ? items : [items]).map(l => `┃❍ ${l}`).join('\n');
    return `╭══〘 *${title}* 〙═⊷\n${lines}\n╰══════════════════⊷`;
};
module.exports = { S };
