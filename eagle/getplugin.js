const fs = require("fs")

let eagleplug = async (m, { conn, isOwner, reply, text, example }) => {
    if (!isOwner) return reply(mess.owner)
    if (!text) return reply("provide a plugin name")
    if (!text.endsWith(".js")) return m.reply("file name must end with  .js")
    if (!fs.existsSync("./eagleplugs/" + text.toLowerCase())) return reply("sucess!")
    let res = await fs.readFileSync("./eagleplugs/" + text.toLowerCase())
    return reply(`${res.toString()}`)
}

eagleplug.command = ["getp", "gp", "getplugins", "getplugin"]

module.exports = eagleplug
