const axios = require('axios');
let eagleplug = async (m, { isOwner, text, conn, reply, isBotAdmins, isAdmins, prefix, command, groupAdmins, args }) => {
	if (!m.isGroup) return reply(global.mess.OnlyGrup);
	if (!isOwner && !isAdmins) return reply(global.mess.admin);

	if (!m.quoted && !m.mentionedJid[0] && isNaN(parseInt(args[0]))) {
		return reply(`*Example :* ${prefix + command} target`);
	}
	let users = m.mentionedJid[0]
		? m.mentionedJid[0]
		: m.quoted
			? m.quoted.sender
			: text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
	if (global.owner.includes(users.replace('@s.whatsapp.net', ''))) {
		return reply('My Owner, Cant Kick Them');
	}
	try {
		await conn.groupParticipantsUpdate(m.chat, [users], 'remove');
		reply(global.mess.success);
	} catch (err) {
		console.error(err);
		const isPermErr = (err||e)?.message?.includes("not-authorized")||(err||e)?.message?.includes("forbidden")||(err||e)?.message?.includes("403"); reply(isPermErr ? global.mess.botAdmin : global.mess.error);
	}
};
eagleplug.help = ['kik']
eagleplug.tags = ['kick']
eagleplug.command = ['remove', 'kick']


module.exports = eagleplug;
