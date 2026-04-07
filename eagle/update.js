const axios = require('axios');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { reply, isOwner, isMainOwner }) => {
    if (!isMainOwner) return reply(global.mess?.owner || '❌ Owner only.');
    const { appname, herokuapi } = require('../set.js');
    if (!appname || !herokuapi) {
        return reply(S('⚠️ Update Error', [
            '*Reason:* APP_NAME or HEROKU_API environment variable is not set.',
            '*Fix:* Set these in your environment variables.',
        ]));
    }
    try {
        await reply(S('🔄 Updating...', ['*Status:* Triggering Heroku redeploy...', '*ETA:* ~2 minutes']));
        await axios.post(`https://api.heroku.com/apps/${appname}/builds`, {
            source_blob: { url: 'https://github.com/Tennor-modz/conn-system/tarball/main' },
        }, {
            headers: {
                Authorization: `Bearer ${herokuapi}`,
                Accept: 'application/vnd.heroku+json; version=3',
            },
        });
        return reply(S('✅ Update Started', ['*Status:* Bot is redeploying on Heroku!', '*ETA:* Check back in ~2 minutes.']));
    } catch (e) {
        return reply(S('⚠️ Update Failed', [`*Reason:* ${e.message}`, '*Fix:* Check your Heroku API key and app name.']));
    }
};

eagleplug.help = ['update'];
eagleplug.tags = ['owner'];
eagleplug.command = ['update', 'redeploy'];
module.exports = eagleplug;
