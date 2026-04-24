const fs = require("fs")
const path = require('path');

let eagleplug = async (m, { conn, text, reply, example }) => {
    let dir = fs.readdirSync('./eagleplugs')
    if (dir.length < 1) return reply("no files in the plugins")
    let teks = "\n"
    for (let e of dir) {
        teks += `* ${e}\n`
    }
    reply(teks)
}

eagleplug.command = ["listplugin", "listplugins"]

module.exports = eagleplug
