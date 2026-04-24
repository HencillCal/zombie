const axios = require('axios');
let eagleplug = async (m, { isOwner, reply }) => {
  if (!isOwner) return reply(global.mess.owner);
  const appname = process.env.APP_NAME;
  const herokuapi = process.env.HEROKU_API;
  if (!appname || !herokuapi) {
    return reply('⚠️ Heroku APP_NAME or HEROKU_API environment variable is not set.');
  }
  try {
    await reply('⏳ Triggering redeploy... please wait up to 2 minutes.');
    const response = await axios.post(
      `https://api.heroku.com/apps/${appname}/builds`,
      { source_blob: { url: 'https://github.com/lordeagle-tech/zynex/tarball/main' } },
      { headers: { Authorization: `Bearer ${herokuapi}`, Accept: 'application/vnd.heroku+json; version=3' } }
    );
    await reply('✅ Redeploy triggered successfully! Bot will restart with the latest version shortly.');
    console.log('Build details:', response.data);
  } catch (error) {
    const errorMessage = error.response?.data || error.message;
    reply(`❌ Failed to redeploy: ${errorMessage}`);
    console.error('Error triggering redeploy:', errorMessage);
  }
};

eagleplug.command = ['redeploy'];
eagleplug.tags = ['owner'];
eagleplug.help = ['update'];

module.exports = eagleplug;
