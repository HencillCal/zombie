let eagleplug = async (m, { reply, conn, fkontak }) => {
  const JsConfuser = require('js-confuser');

  if (!m.message?.extendedTextMessage?.contextInfo?.quotedMessage) {
    return reply('❌ Please reply to a .js file to encrypt it.');
  }
  const quotedMessage = m.message.extendedTextMessage.contextInfo.quotedMessage;
  const quotedDocument = quotedMessage.documentMessage;
  if (!quotedDocument || !quotedDocument.fileName.endsWith('.js')) {
    return reply('❌ Please reply to a JavaScript (.js) file.');
  }
  try {
    const fileName = quotedDocument.fileName;
    const docBuffer = await m.quoted.download();
    if (!docBuffer) return reply('❌ Could not download the file.');

    await conn.sendMessage(m.chat, { react: { text: '🕛', key: m.key } });

    const obfuscatedCode = await JsConfuser.obfuscate(docBuffer.toString(), {
      target: 'node',
      preset: 'high',
      compact: true,
      minify: true,
      flatten: true,
      identifierGenerator: function () {
        const originalString = '素GIDDY晴TENNOR晴';
        const randomString = (length) => {
          let result = '';
          const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
          for (let i = 0; i < length; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
          return result;
        };
        return originalString.replace(/[^a-zA-Z素GIDDY晴TENNOR晴]/g, '') + randomString(2);
      },
      renameVariables: true,
      renameGlobals: true,
      stringEncoding: true,
      stringSplitting: 0.0,
      stringConcealing: true,
      stringCompression: true,
      duplicateLiteralsRemoval: 1.0,
      shuffle: { hash: 0.0, true: 0.0 },
      stack: true,
      controlFlowFlattening: 1.0,
      opaquePredicates: 0.9,
      deadCode: 0.0,
      dispatcher: true,
      rgf: false,
      calculator: true,
      hexadecimalNumbers: true,
      movedDeclarations: true,
      objectExtraction: true,
      globalConcealing: true,
    });

    await conn.sendMessage(m.chat, {
      document: Buffer.from(obfuscatedCode, 'utf-8'),
      mimetype: 'application/javascript',
      fileName: `${fileName}`,
      caption: `✅ Encrypted Successfully\n• Type: Hard Code\n• File: ${fileName}`,
    }, { quoted: fkontak });

  } catch (err) {
    console.error('Encryption error:', err);
    await reply(`❌ An error occurred: ${err.message}`);
  }
};

eagleplug.command = ['enc', 'encrypt', 'obfuscate'];
eagleplug.tags = ['utility'];
eagleplug.help = ['enc (reply to a .js file)'];

module.exports = eagleplug;
