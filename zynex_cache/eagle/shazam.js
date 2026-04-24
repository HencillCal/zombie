const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { S } = require('../library/lib/style');

let eagleplug = async (m, { conn, reply, command, q, prefix, quoted, mime, from }) => {
    if (!['shazam', 'detectsong', 'identify'].includes(command)) return;

    const qMsg = m.quoted || m;
    const qMime = (qMsg.msg || qMsg)?.mimetype || mime || '';

    if (!m.quoted || !/audio|video/.test(qMime)) return reply(S('🎵 Song Identifier', [
        `*Usage:* Reply to an audio/video with ${prefix}${command}`,
        `*Identifies:* Song title, artist, album`,
        `*Powered by:* AudD Music Recognition`,
    ]));

    await reply(S('🎵 Identifying Song...', ['*Status:* Analyzing audio...']));

    try {
        const media = await qMsg.download();
        if (!media) throw new Error('Could not download audio');

        const tmpPath = path.join(require('os').tmpdir(), `shazam_${Date.now()}.ogg`);
        fs.writeFileSync(tmpPath, media);

        const FormData = require('form-data');
        const form = new FormData();
        form.append('file', fs.createReadStream(tmpPath), { filename: 'audio.ogg' });
        form.append('return', 'apple_music,spotify,deezer,lyrics');
        form.append('api_token', 'test'); // free tier

        const res = await axios.post('https://api.audd.io/', form, {
            headers: form.getHeaders(),
            timeout: 30000,
        });

        fs.unlinkSync(tmpPath);

        const result = res.data?.result;
        if (!result) {
            return reply(S('❌ Song Not Recognized', [
                '*Status:* Could not identify the audio',
                '*Tips:* Make sure audio is clear and at least 5 seconds long',
                '*Tip:* Try with a different part of the song',
            ]));
        }

        const spotify = result.spotify;
        const apple   = result.apple_music;

        let msg =
            `╭══〘 *🎵 SONG IDENTIFIED* 〙═⊷\n` +
            `┃❍ *Title:* ${result.title}\n` +
            `┃❍ *Artist:* ${result.artist}\n` +
            `┃❍ *Album:* ${result.album || 'N/A'}\n` +
            `┃❍ *Released:* ${result.release_date || 'N/A'}\n` +
            `┃❍ *Label:* ${result.label || 'N/A'}\n`;

        if (spotify?.external_urls?.spotify) msg += `┃❍ *Spotify:* ${spotify.external_urls.spotify}\n`;
        if (apple?.url) msg += `┃❍ *Apple Music:* ${apple.url}\n`;
        msg += `╰══════════════════⊷`;

        if (result.spotify?.album?.images?.[0]?.url) {
            return conn.sendMessage(from, {
                image: { url: result.spotify.album.images[0].url },
                caption: msg,
            }, { quoted: m });
        }
        return reply(msg);

    } catch (e) {
        return reply(S('⚠️ Identification Failed', [
            `*Reason:* ${e.message?.slice(0, 100)}`,
            `*Tip:* Audio must be clear, at least 5s long`,
        ]));
    }
};

eagleplug.command = ['shazam', 'detectsong', 'identify'];
eagleplug.tags = ['media'];
eagleplug.help = ['shazam — Reply to audio to identify the song'];

module.exports = eagleplug;
