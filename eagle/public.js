const axios = require("axios");
 
let eagleplug = async (m, { isOwner,reply,conn }) => {
                if (!isOwner) return reply(mess.owner)
                conn.private = false
                reply('*Successful in Changing To Self Usage*')
            };
            
eagleplug.help = ['public']
eagleplug.tags = ['public']
eagleplug.command = ['public']
 
module.exports = eagleplug;