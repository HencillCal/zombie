const axios = require('axios');
const { S } = require('../library/lib/style');

const GITHUB_REPO = 'Tennor-modz/conn-system';
const GITHUB_API  = `https://api.github.com/repos/${GITHUB_REPO}/commits/main`;

let eagleplug = async (m, { reply, isMainOwner }) => {
    if (!isMainOwner) return reply(global.mess?.owner || '❌ Owner only.');

    const { appname, herokuapi } = require('../set.js');
    if (!appname || !herokuapi) {
        return reply(S('⚠️ Update Error', [
            '*Reason:* APP_NAME or HEROKU_API environment variable is not set.',
            '*Fix:* Set these in your environment variables.',
        ]));
    }

    await reply(S('🔍 Checking for Updates...', ['*Status:* Comparing local vs GitHub version...']));

    try {
        // Fetch latest commit from GitHub
        const ghRes = await axios.get(GITHUB_API, {
            headers: { 'User-Agent': 'ZYNEX-MD-Bot' },
            timeout: 15000,
        });
        const latestSha   = ghRes.data?.sha?.slice(0, 7) || 'unknown';
        const latestMsg   = ghRes.data?.commit?.message || 'No message';
        const latestDate  = ghRes.data?.commit?.committer?.date
            ? new Date(ghRes.data.commit.committer.date).toLocaleString()
            : 'Unknown';

        // Check Heroku's current build to get deployed SHA if available
        let deployedSha = 'local';
        try {
            const herokuRes = await axios.get(`https://api.heroku.com/apps/${appname}/builds`, {
                headers: {
                    Authorization: `Bearer ${herokuapi}`,
                    Accept: 'application/vnd.heroku+json; version=3',
                },
                timeout: 15000,
            });
            const builds = herokuRes.data;
            if (Array.isArray(builds) && builds.length) {
                const last = builds[builds.length - 1];
                deployedSha = last?.source_blob?.url?.includes('tarball')
                    ? 'tarball'
                    : (last?.slug?.id?.slice(0, 7) || 'unknown');
            }
        } catch (_) {}

        const alreadyLatest = deployedSha === latestSha;
        if (alreadyLatest) {
            return reply(S('✅ Already Up to Date', [
                `*Latest Commit:* \`${latestSha}\``,
                `*Message:* ${latestMsg}`,
                `*Date:* ${latestDate}`,
                `*Status:* No update needed`,
            ]));
        }

        await reply(S('🔄 Update Found — Redeploying...', [
            `*Latest Commit:* \`${latestSha}\``,
            `*Message:* ${latestMsg}`,
            `*Date:* ${latestDate}`,
            `*ETA:* ~2 minutes`,
        ]));

        await axios.post(`https://api.heroku.com/apps/${appname}/builds`, {
            source_blob: { url: `https://github.com/${GITHUB_REPO}/tarball/main` },
        }, {
            headers: {
                Authorization: `Bearer ${herokuapi}`,
                Accept: 'application/vnd.heroku+json; version=3',
            },
        });

        return reply(S('✅ Update Started', [
            '*Status:* Bot is redeploying on Heroku!',
            '*ETA:* Check back in ~2 minutes.',
        ]));

    } catch (e) {
        return reply(S('⚠️ Update Failed', [
            `*Reason:* ${e.response ? `HTTP ${e.response.status} — ${e.response.data?.message || 'API error'}` : e.message}`,
            '*Fix:* Check your Heroku API key and app name.',
        ]));
    }
};

eagleplug.help = ['update'];
eagleplug.tags = ['owner'];
eagleplug.command = ['update', 'redeploy'];
module.exports = eagleplug;
