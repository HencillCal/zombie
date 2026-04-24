const axios = require('axios')

let eagleplug = async (m, { reply, sendBtn, text, prefix }) => {
    try {
        await reply('🎭 Generating identity...')

        const gender = text?.toLowerCase() === 'male' ? 'male' : text?.toLowerCase() === 'female' ? 'female' : ''
        const url = `https://randomuser.me/api/?${gender ? 'gender=' + gender + '&' : ''}nat=us,gb,au,ca&inc=name,email,phone,location,dob,login`

        const res = await axios.get(url, { timeout: 12000 })
        const p = res.data?.results?.[0]
        if (!p) throw new Error('No data returned')

        const name = `${p.name.first} ${p.name.last}`
        const dob = new Date(p.dob.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

        const body =
            `╭──〘 *🎭 Fake Identity* 〙──╮\n` +
            `┃ _For fun/testing — not a real person_\n` +
            `┃\n` +
            `┃ 👤 *Name:* ${name}\n` +
            `┃ 🎂 *Birthday:* ${dob} (Age: ${p.dob.age})\n` +
            `┃ 📧 *Email:* ${p.email}\n` +
            `┃ 📞 *Phone:* ${p.phone}\n` +
            `┃ 🏠 *Address:* ${p.location.street.number} ${p.location.street.name}\n` +
            `┃ 🏙️ *City:* ${p.location.city}, ${p.location.state}\n` +
            `┃ 🌍 *Country:* ${p.location.country}\n` +
            `┃ 📮 *Postcode:* ${p.location.postcode}\n` +
            `┃ 🔑 *Username:* ${p.login?.username || 'N/A'}\n` +
            `┃ 🔒 *Password:* ${p.login?.password || 'N/A'}\n` +
            `╰──────────────────────────────╯`

        return sendBtn(
            '🎭 Fake Identity',
            body,
            [
                { id: `${prefix}fakeinfo`, text: '🔄 Generate Another' },
                { id: `${prefix}fakeinfo male`, text: '👨 Male' },
                { id: `${prefix}fakeinfo female`, text: '👩 Female' },
            ],
            `${prefix}fakeinfo | fakeinfo male | fakeinfo female`
        )
    } catch (e) {
        reply(`❌ Could not generate identity: ${e.message}`)
    }
}

eagleplug.command = ['fakeinfo', 'fakeid', 'randomuser', 'genuser']
eagleplug.tags = ['tools']
eagleplug.help = ['fakeinfo', 'fakeinfo male', 'fakeinfo female']

module.exports = eagleplug
