const fs = require('fs')
const chalk = require('chalk')
if (fs.existsSync('.env')) require('dotenv').config({ path: __dirname+'/.env' })


global.SESSION_ID = process.env.SESSION_ID || '' 
// Owner Setting
global.xprefix = process.env.BOT_PREFIX || (function () {
    try { return require('./config.json').prefix || '.'; } catch { return '.'; }
})() || '.'
global.owner = ["254717459770",]
global.error = ["6666",]
global.ownername = process.env.OWNER_NAME ||'𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘'
global.antidelete = process.env.ANTI_DELETE || true
//━━━━━━━━━━━━━━━━━━━━━━━━//
// Bot Setting
global.botname = "𝘇𝘆𝗻𝗲𝘅-𝗺𝗱"
global.botversion = "2.0.0"
global.typebot = "Plugin"
global.session = "trashsession"
global.connect = true
global.statusview = true // Always on — hardcoded, cannot be disabled
global.antilinkgc = process.env.ANTILINK_GROUP || true
global.autoTyping = process.env.AUTO_TYPE || false
global.autoRecord = process.env.AUTO_RECORD || false
global.thumb = "https://files.catbox.moe/xwugjv.jpg"
global.wagc = "https://chat.whatsapp.com/BPyIptm3ZH68y4pSPrLMyq?mode=r_t"
global.caption = "𝗭𝗬𝗡𝗘𝗫-𝗠𝗗 media"
//━━━━━━━━━━━━━━━━━━━━━━━━//
// Sticker Marker
global.packname = process.env.PACK_NAME ||'𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'
global.packname = process.env.AUTHOR||'𝗭𝗬𝗡𝗘𝗫-𝗠𝗗'
//━━━━━━━━━━━━━━━━━━━━━━━━//
// Respon Message
global.mess = {
    success: '✅ Done.',
    admin: '🚨 Admin only.',
    premium: '🆘must be a premium user.',
    botAdmin: '🤖 Make me admin first.',
    owner: '👑 Owner only.',
    OnlyGrup: '👥 Group only.',
    private: '📩 Private chat only.',
    wait: '⏳ Processing...',
    error: '⚠️ Error occurred.',
}
//━━━━━━━━━━━━━━━━━━━━━━━━//
// File Update
let file = require.resolve(__filename)
fs.watchFile(file, () => {
fs.unwatchFile(file)
console.log(`Update File 📁 : ${__filename}`)
delete require.cache[file]
require(file)
})
