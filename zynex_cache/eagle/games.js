const { getBuffer } = require('../library/lib/function');

const truthList = [
  "Have you ever liked anyone? How long?",
  "What is your biggest fear?",
  "Have you ever liked someone and felt that person likes you too?",
  "What makes you happy when you're sad?",
  "Have you ever stolen money from your parents? Why?",
  "Who is the most influential person in your life?",
  "Who is your celebrity crush?",
  "Have you ever cheated in an exam?",
  "What is the biggest lie you ever told your parents?",
  "Have you ever been rejected? How did it feel?",
  "What song do you sing most in the shower?",
  "Have you ever had a near-death experience?",
  "When was the last time you were really angry. Why?",
  "Do you have any hidden talents? What are they?",
  "What is the scariest thing that's ever happened to you?",
  "Have you ever ghosted a friend?",
  "What is the most embarrassing item in your room?",
  "Have you ever faked sick to get out of school?",
  "What is your biggest regret?",
  "Who do you text the most?",
  "What app do you waste the most time on?",
  "What was your worst habit at school?",
  "Have you ever laughed so hard you peed your pants?",
  "What is the biggest mistake you have ever made?",
  "When was the last time you cried?",
  "Who is your secret crush?",
  "Who was your crush during school days?",
  "What is the last YouTube video you watched?",
  "Have you ever prank called someone?",
  "If you could swap lives with anyone here for a week, who would it be?",
];

const dareList = [
  "Sing the chorus of the last song you played in a voice note.",
  "Send a voice note saying 'Can I call you baby?'",
  "Change your name to *I AM DONKEY* for 24 hours.",
  "Take an embarrassing selfie and set it as your profile picture for 1 hour.",
  "Open your front door and howl like a wolf for 10 seconds.",
  "Tell the saddest story you know in a voice note.",
  "Walk on your elbows and knees for as long as you can.",
  "Act like a chicken in front of your parents.",
  "Pick up a random book and read one page out loud in a voice note.",
  "Send the last 5 messages from your most recent chat (no names, just the messages).",
  "Say 'YOU ARE SO BEAUTIFUL, DON'T LIE' to someone in this group.",
  "Breakdance for 30 seconds and send a video.",
  "Say the alphabet backwards in a voice note.",
  "Call your bestie and say 'I love you' without explanation.",
  "Send a selfie without any filter right now.",
  "Change your status to something embarrassing for 1 hour.",
  "Write a poem about someone in this group and send it.",
  "Put your photo on your status with caption 'This is me' for 30 minutes.",
  "Text the 5th contact in your phone list 'Hey stranger 👋'",
  "Do 20 pushups and send proof via voice note or photo.",
];

let eagleplug = async (m, { command, reply, conn, from }) => {
  const imgUrl = 'https://i.ibb.co/305yt26/bf84f20635dedd5dde31e7e5b6983ae9.jpg';
  try {
    const imgBuffer = await getBuffer(imgUrl);
    if (command === 'truth') {
      const question = truthList[Math.floor(Math.random() * truthList.length)];
      await conn.sendMessage(from, { image: imgBuffer, caption: `🎯 *You chose TRUTH!*\n\n_${question}_` }, { quoted: m });
    } else if (command === 'dare') {
      const challenge = dareList[Math.floor(Math.random() * dareList.length)];
      await conn.sendMessage(from, { image: imgBuffer, caption: `🔥 *You chose DARE!*\n\n_${challenge}_` }, { quoted: m });
    }
  } catch (e) {
    if (command === 'truth') {
      reply(`🎯 *Truth:*\n\n_${truthList[Math.floor(Math.random() * truthList.length)]}_`);
    } else {
      reply(`🔥 *Dare:*\n\n_${dareList[Math.floor(Math.random() * dareList.length)]}_`);
    }
  }
};

eagleplug.command = ['truth', 'dare'];
eagleplug.tags = ['fun'];
eagleplug.help = ['truth', 'dare'];

module.exports = eagleplug;
