const axios = require("axios");
 
let eagleplug = async (m, { isOwner,reply,conn }) => {
                if (!isOwner) return reply(mess.owner)
                conn.public = false
                reply('*Successful in Changing To Self Usage*')
            };
            
eagleplug.help = ['self']
eagleplug.tags = ['private']
eagleplug.command = ['private']
 
module.exports = eagleplug;