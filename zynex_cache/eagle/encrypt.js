const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, fkontak }) => {
    try {
        const JsConfuser = require('js-confuser');
        const quotedMsg = m.message?.extendedTextMessage?.contextInfo?.quotedMessage;
        const quotedDoc = quotedMsg?.documentMessage;
        if (!quotedMsg || !quotedDoc || !quotedDoc.fileName?.endsWith('.js')) {
            return reply(S('🔒 Encrypt', ['*Usage:* Reply to a .js file with .encrypt', '*Note:* Only JavaScript files are supported.']));
        }
        await conn.sendMessage(m.chat, { react: { text: '🕛', key: m.key } });
        const docBuffer = await m.quoted.download();
        if (!docBuffer) return reply(S('⚠️ Error', ['*Reason:* Failed to download the file.']));
        const obfuscated = await JsConfuser.obfuscate(docBuffer.toString(), {
            target: 'node',
            preset: 'high',
            compact: true,
            minify: true,
            flatten: true,
            renameVariables: true,
            renameGlobals: true,
            stringEncoding: true,
            stringConcealing: true,
            stringCompression: true,
            duplicateLiteralsRemoval: 1.0,
            stack: true,
            controlFlowFlattening: 1.0,
            opaquePredicates: 0.9,
            dispatcher: true,
            calculator: true,
            hexadecimalNumbers: true,
            movedDeclarations: true,
            objectExtraction: true,
            globalConcealing: true,
        });
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        return conn.sendMessage(m.chat, {
            document: Buffer.from(obfuscated, 'utf-8'),
            mimetype: 'application/javascript',
            fileName: quotedDoc.fileName,
            caption: S('✅ Encrypted', ['*Type:* High-preset obfuscation', `*File:* ${quotedDoc.fileName}`]),
        }, { quoted: fkontak });
    } catch (e) {
        return reply(S('⚠️ Encryption Error', [`*Reason:* ${e.message}`]));
    }
};

eagleplug.help = ['encrypt'];
eagleplug.tags = ['tool'];
eagleplug.command = ['enc', 'encrypt'];
module.exports = eagleplug;
