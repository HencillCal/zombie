const axios = require("axios");
 
let trashplug = async (m, { isOwner,reply,trashcore }) => {
                if (!isOwner) return reply(mess.owner)
                trashcore.private = false
                reply('*Successful in Changing To Self Usage*')
            };
            
trashplug.help = ['public']
trashplug.tags = ['public']
trashplug.command = ['public']
 
module.exports = trashplug;