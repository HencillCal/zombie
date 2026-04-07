const { S } = require('../library/lib/style');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');
const os = require('os');

const tmpFile = (ext) => path.join(os.tmpdir(), `zynex_${Date.now()}.${ext}`);

let eagleplug = async (m, { conn, reply, command, prefix, quoted, mime, from }) => {
    const q = m.quoted || m;
    const msg = (q.msg || q);
    const mtype = mime || msg?.mimetype || '';

    const getMedia = async () => {
        try { return await q.download(); } catch { return null; }
    };

    // ── tovideo / tovid ───────────────────────────────────────────────
    if (['tovideo', 'tovid'].includes(command)) {
        if (!q || !/image|gif/.test(mtype)) return reply(S('🎬 To Video', [`*Usage:* Reply to an image/gif with ${prefix}${command}`]));
        await reply(S('⏳ Converting...', ['*Status:* Converting to video...']));
        try {
            const media = await getMedia();
            if (!media) throw new Error('Could not download media');
            const input = tmpFile('jpg');
            const output = tmpFile('mp4');
            fs.writeFileSync(input, media);
            await new Promise((resolve, reject) => {
                ffmpeg(input).loop(3).fps(30).size('640x480').outputOptions(['-pix_fmt yuv420p']).save(output).on('end', resolve).on('error', reject);
            });
            const vid = fs.readFileSync(output);
            await conn.sendMessage(from, { video: vid, caption: '✅ Converted to video!' }, { quoted: m });
            fs.unlinkSync(input); fs.unlinkSync(output);
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── toaudio / toaud ───────────────────────────────────────────────
    if (['toaudio', 'toaud'].includes(command)) {
        if (!q || !/video/.test(mtype)) return reply(S('🎵 To Audio', [`*Usage:* Reply to a video with ${prefix}${command}`]));
        await reply(S('⏳ Converting...', ['*Status:* Extracting audio...']));
        try {
            const media = await getMedia();
            if (!media) throw new Error('Could not download media');
            const input = tmpFile('mp4');
            const output = tmpFile('mp3');
            fs.writeFileSync(input, media);
            await new Promise((resolve, reject) => {
                ffmpeg(input).toFormat('mp3').audioCodec('libmp3lame').save(output).on('end', resolve).on('error', reject);
            });
            const aud = fs.readFileSync(output);
            await conn.sendMessage(from, { audio: aud, mimetype: 'audio/mpeg', ptt: false }, { quoted: m });
            fs.unlinkSync(input); fs.unlinkSync(output);
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── tomp3 ─────────────────────────────────────────────────────────
    if (command === 'tomp3') {
        if (!q || !/audio|video/.test(mtype)) return reply(S('🎵 To MP3', [`*Usage:* Reply to audio/video with ${prefix}tomp3`]));
        await reply(S('⏳ Converting...', ['*Status:* Converting to MP3...']));
        try {
            const media = await getMedia();
            if (!media) throw new Error('Could not download media');
            const ext = /video/.test(mtype) ? 'mp4' : 'ogg';
            const input = tmpFile(ext);
            const output = tmpFile('mp3');
            fs.writeFileSync(input, media);
            await new Promise((resolve, reject) => {
                ffmpeg(input).toFormat('mp3').audioCodec('libmp3lame').save(output).on('end', resolve).on('error', reject);
            });
            const aud = fs.readFileSync(output);
            await conn.sendMessage(from, { audio: aud, mimetype: 'audio/mpeg', ptt: false }, { quoted: m });
            fs.unlinkSync(input); fs.unlinkSync(output);
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── tovn / tovoice ────────────────────────────────────────────────
    if (['tovn', 'tovoice'].includes(command)) {
        if (!q || !/audio|video/.test(mtype)) return reply(S('🎙️ To Voice Note', [`*Usage:* Reply to audio/video with ${prefix}${command}`]));
        await reply(S('⏳ Converting...', ['*Status:* Converting to voice note...']));
        try {
            const media = await getMedia();
            if (!media) throw new Error('Could not download media');
            const ext = /video/.test(mtype) ? 'mp4' : 'ogg';
            const input = tmpFile(ext);
            const output = tmpFile('ogg');
            fs.writeFileSync(input, media);
            await new Promise((resolve, reject) => {
                ffmpeg(input).toFormat('ogg').audioCodec('libopus').save(output).on('end', resolve).on('error', reject);
            });
            const aud = fs.readFileSync(output);
            await conn.sendMessage(from, { audio: aud, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: m });
            fs.unlinkSync(input); fs.unlinkSync(output);
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── todoc / todocument ────────────────────────────────────────────
    if (['todoc', 'todocument'].includes(command)) {
        if (!q) return reply(S('📄 To Document', [`*Usage:* Reply to any media with ${prefix}${command}`]));
        await reply(S('⏳ Converting...', ['*Status:* Converting to document...']));
        try {
            const media = await getMedia();
            if (!media) throw new Error('Could not download media');
            const fileName = `zynex_${Date.now()}.${mtype.split('/')[1] || 'bin'}`;
            await conn.sendMessage(from, { document: media, mimetype: mtype || 'application/octet-stream', fileName }, { quoted: m });
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── toptt ─────────────────────────────────────────────────────────
    if (command === 'toptt') {
        if (!q || !/audio|video/.test(mtype)) return reply(S('🎙️ To PTT', [`*Usage:* Reply to audio/video with ${prefix}toptt`]));
        await reply(S('⏳ Converting...', []));
        try {
            const media = await getMedia();
            if (!media) throw new Error('Could not download media');
            await conn.sendMessage(from, { audio: media, mimetype: 'audio/ogg; codecs=opus', ptt: true }, { quoted: m });
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── urlconvert ────────────────────────────────────────────────────
    if (command === 'urlconvert') {
        if (!q) return reply(S('🔗 URL Convert', [`*Usage:* Reply to media with ${prefix}urlconvert`]));
        try {
            const media = await getMedia();
            if (!media) throw new Error('Could not download media');
            const mime2 = mtype || 'application/octet-stream';
            const { TelegraPh } = require('../library/lib/function');
            const url = await TelegraPh(media, mime2).catch(() => null);
            if (!url) throw new Error('Upload failed');
            return reply(S('✅ Media URL', [`*URL:* ${url}`, `*Type:* ${mime2}`]));
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── tozip ─────────────────────────────────────────────────────────
    if (command === 'tozip') {
        if (!q) return reply(S('📦 To ZIP', [`*Usage:* Reply to a document/file with ${prefix}tozip`]));
        await reply(S('⏳ Zipping...', []));
        try {
            const media = await getMedia();
            if (!media) throw new Error('Could not download media');
            const archiver = require('archiver');
            const output = tmpFile('zip');
            const outputStream = fs.createWriteStream(output);
            const archive = archiver('zip', { zlib: { level: 9 } });
            archive.pipe(outputStream);
            archive.append(media, { name: `file.${mtype?.split('/')[1] || 'bin'}` });
            await archive.finalize();
            await new Promise(r => outputStream.on('close', r));
            const zip = fs.readFileSync(output);
            await conn.sendMessage(from, { document: zip, mimetype: 'application/zip', fileName: 'zynex_archive.zip' }, { quoted: m });
            fs.unlinkSync(output);
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`, `*Tip:* archiver package required`]));
        }
    }
};

eagleplug.help = ['converter2'];
eagleplug.tags = ['converter'];
eagleplug.command = ['tovideo', 'tovid', 'toaudio', 'toaud', 'tomp3', 'tovn', 'tovoice', 'todoc', 'todocument', 'toptt', 'urlconvert', 'tozip'];
module.exports = eagleplug;
