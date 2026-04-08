const axios = require('axios');
let eagleplug = async (m, { isOwner,text,conn,reply,isAdmins }) => {
				if (!m.isGroup) return reply(mess.OnlyGrup);
				if (!isAdmins && !isOwner) return reply(mess.admin);
			
				await conn.groupRevokeInvite(m.chat)
					.then(res => {
						reply(mess.succes)
					}).catch(() => reply(mess.error))
				};
eagleplug.help = ['restrict']
eagleplug.tags = ['reset']
eagleplug.command = ['revoke']


module.exports = eagleplug;
