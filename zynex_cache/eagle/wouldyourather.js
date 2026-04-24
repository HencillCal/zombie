const wyrQuestions = [
  "Would you rather be able to fly or be invisible?",
  "Would you rather have unlimited money or unlimited knowledge?",
  "Would you rather live in the past or the future?",
  "Would you rather never use social media again or never watch a movie again?",
  "Would you rather be the funniest person in the room or the smartest?",
  "Would you rather have the ability to read minds or see the future?",
  "Would you rather live without music or without movies?",
  "Would you rather be famous but hated or unknown but loved?",
  "Would you rather always be 10 minutes late or 20 minutes early?",
  "Would you rather have a rewind button or a pause button for your life?",
  "Would you rather speak every language fluently or play every instrument perfectly?",
  "Would you rather live in a treehouse or in a submarine?",
  "Would you rather have free Wi-Fi everywhere or free food everywhere?",
  "Would you rather be able to teleport or stop time?",
  "Would you rather never feel cold or never feel hot?",
  "Would you rather have a personal chef or a personal driver?",
  "Would you rather always speak your mind or never speak again?",
  "Would you rather be the best player on a losing team or the worst on a winning team?",
  "Would you rather live without AC or without heating?",
  "Would you rather have super strength or super speed?",
  "Would you rather know when you will die or how you will die?",
  "Would you rather be stuck in an elevator or stuck on a ski lift?",
  "Would you rather have no phone or no computer?",
  "Would you rather always win arguments or never get stuck in traffic?",
  "Would you rather be a famous actor or a famous scientist?"
]

let eagleplug = async (m, { reply }) => {
  let question = wyrQuestions[Math.floor(Math.random() * wyrQuestions.length)]
  reply(`🤔 *Would You Rather?*\n\n${question}\n\n_Reply with your choice!_`)
}

eagleplug.help = ['wyr']
eagleplug.tags = ['fun']
eagleplug.command = ['wyr', 'wouldyourather']

module.exports = eagleplug
