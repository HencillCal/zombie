const fs = require("fs")

let trashplug = async (m, { trashcore,isOwner, reply, text, example }) => {
if (!isOwner) return reply(mess.owner)  
if (!text) return reply("provide a plugin name")
if (!text.endsWith(".js")) return m.reply("file name must end with  .js")
if (!fs.existsSync("./eagle/" + text.toLowerCase())) return reply("sucess!")
let res = await fs.readFileSync("./eagle/" + text.toLowerCase())
return reply(`${res.toString()}`)
}

trashplug.command = ["getp", "gp", "getplugins", "getplugin"]

module.exports = trashplug