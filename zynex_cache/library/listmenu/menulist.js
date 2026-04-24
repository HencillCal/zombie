const chalk = require('chalk')
const fs = require('fs')
const Menu = `╭─⊷𝘇𝘆𝗻𝗲𝘅-𝗺𝗱─
│▢ Owner: ${global.ownername}
│▢ Version: 2.0.0
│▢ Type: ${global.typebot}
│▢ Description: made by lord eagle
╰────────────
╭─⊷🐦‍🔥MAIN-CMD─
│ • menu                    
│ • ping
│ • ping2
│ • uptime
│ • alive
│ • s
│ • botinfo
│ • listplugin 
│ • update 
│ • request 
│ • repo
│ • retrieve
│ • vv
╰────────────
╭─⊷👑CTRL-BOT─
│ • public                    
│ • private
│ • addaccess
│ • delaccess    
│ • autoreact    
│ • block
│ • unblock
│ • autotyping
│ • autorecord 
│ • autobio
│ • setprefix 
│ • autostatusview 
│ • onlygc
│ • onlypc
│ • unavailable 
│ • >
│ • $
╰────────────
╭─⊷🏓MEDIA-CMD─
│ • play       
│ • playdoc       
│ • ytmp4 
│ • ytmp3
│ • ytvid 
│ • yts 
│ • pinterestdl 
│ • twitterdl
│ • vv
│ • song
│ • tt
│ • tiktok  
│ • igdl      
│ • spotify
│ • video
│ • sticker
│ • s
╰────────────
╭─⊷🤖AI-CMD─
│ • ai
│ • gpt
│ • zynex
│ • chatgpt
│ • gemini 
│ • gemma
│ • copilot       
│ • flux
│ • aiimage
│ • imagine
│ • wormgpt
│ • darkgpt
│ • clearai
╰────────────
╭─⊷⚡GET-CMD─
│ • translate
│ • tr
│ • setlang
│ • google
│ • gsearch
│ • gethtml
│ • getpp 
│ • getplugin 
│ • save
│ • gitclone
│ • weather 
│ • shorturl
│ • enc
│ • idch
│ • dev
│ • removebg
╰────────────
╭─⊷👥GRUP-CMD─
│ • add
│ • remove
│ • kick
│ • promote
│ • revoke
│ • approve
│ • reject
│ • antilinkgc
│ • antilink
│ • tagall
│ • hidetag
│ • close
│ • open
│ • kickall
│ • linkgc
│ • setppgc
│ • setdesc
│ • tagme
│ • warn
│ • unwarn
│ • welcome 
│ • goodbye 
│ • pin
│ • disp-1
│ • disp-7 
│ • disp-90 
│ • disp-off
╰────────────
╭─⊷🩸EPHOTO-CMD─
│ • glithtext
│ • lighteffects 
│ • writetext
│ • advancedglow
│ • typographytext
│ • pixelglitch
│ • neonglitch 
│ • flagtext
│ • flag3dtext
│ • deletingtext
│ • blackpinkstyle
│ • glowingtex
│ • underwater 
│ • logomaker
│ • cartoonstyle
│ • papercutstyle
│ • watercolortext
│ • effectclouds
│ • blackpinklogo
│ • gradienttext
│ • luxurygold
│ • sandsummer
│ • multicoloredneon
│ • galaxywallpaper 
│ • 1917style
│ • galaxystyle
│ • royaltext
│ • freecreate
╰────────────
╭─⊷🤠FUN-CMD─
│ • truth
│ • dare  
│ • joke
│ • meme
│ • quote
│ • fact
│ • 8ball
│ • cry
│ • kill
│ • happy
│ • hug
│ • lick
│ • pat
│ • bite
│ • kiss
│ • bully
│ • bonk
│ • poke
│ • slap
│ • wink
│ • dance
│ • cuddle
│ • cringe
│ • blush
│ • smile
│ • shinobu
│ • handhold
│ • highfive
│ • wave
│ • nom
│ • feed
│ • meow
│ • woof
│ • lizard
│ • spank
│ • tickle
│ • fox_girl
│ • avatar
│ • goose
│ • gecg
╰────────────
╭─⊷🏟️FUTBOL-CMD─
│ • epl
│ • laliga
│ • serie-a
│ • ligue-1
│ • bundesliga
╰────────────
╭─⊷🔄CONVERTER-CMD─
│ • sticker
│ • s
│ • toimg
│ • tovideo
│ • toaudio
│ • todoc
│ • tovoice
│ • tomp3
╰────────────
╭─⊷🎮GAME-CMD─
│ • dice
│ • roll
│ • 8ball
│ • trivia
│ • quiz
╰────────────
> By 𝗟𝗢𝗥𝗗 𝗘𝗔𝗚𝗟𝗘`

module.exports = Menu
let file = require.resolve(__filename)
fs.watchFile(file, () => {
        fs.unwatchFile(file)
        console.log(chalk.redBright(`Update ${__filename}`))
        delete require.cache[file]
        require(file)
})
