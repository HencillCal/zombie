const axios = require('axios');
let eagleplug = async (m, {command, prefix,q,isOwner,reply,text,args }) => {
                if (!isOwner) return reply(mess.owner)
                if (args.length < 1) return reply(`Example ${prefix + command} on/off`)
                if (q === 'on') {
                    autoTyping = true
                                        reply(`Autotyping presence is now set to ${q}`)
                } else if (q === 'off') {
                    autoTyping = false
                    reply(`Autotyping presence is now set to ${q}`)
                    }
                };
    
eagleplug.help = ['autotypes']
eagleplug.tags = ['autotyping']
eagleplug.command = ['autotype', 'autotyping']


module.exports = eagleplug;
