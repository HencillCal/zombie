const axios = require('axios');
let eagleplug = async (m, { isOwner,text,conn,reply,isAdmins,prefix, command }) => {
				if (!m.isGroup) return reply(mess.grouo)
				if (!isOwner && !isAdmins) return reply(mess.admin)
				if (!text) return reply(`*Example :* ${prefix + command} target`)
				let users = m.mentionedJid[0] ? m.mentionedJid[0] : m.quoted ? m.quoted.sender : text.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
				if (!m.mentionedJid[0] && !m.quoted && !text) return reply(`*Example :* ${prefix + command} target`)
				await conn.groupParticipantsUpdate(m.chat, [users], 'demote').then((res) => reply(mess.succes)).catch((err) => reply(mess.error))
			};
eagleplug.help = ['dismiss']
eagleplug.tags = ['demote']
eagleplug.command = ['demote']


module.exports = eagleplug;	

module.exports = eagleplug;		