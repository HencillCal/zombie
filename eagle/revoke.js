const axios = require('axios');
let trashplug = async (m, { isOwner,text,trashcore,reply,isAdmins }) => {
				if (!m.isGroup) return reply(mess.OnlyGrup);
				if (!isAdmins && !isOwner) return reply(mess.admin);
			
				await trashcore.groupRevokeInvite(m.chat)
					.then(res => {
						reply(mess.succes)
					}).catch(() => reply(mess.error))
				};
trashplug.help = ['restrict']
trashplug.tags = ['reset']
trashplug.command = ['revoke']


module.exports = trashplug;	