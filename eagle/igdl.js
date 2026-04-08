const axios = require('axios');
const cheerio = require('cheerio');

async function yt5sIo(url) {
  try {
    const form = new URLSearchParams();
    form.append('q', url);
    form.append('vt', 'home');
    const { data } = await axios.post('https://yt5s.io/api/ajaxSearch', form, {
      headers: {
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    if (data.status !== 'ok') throw new Error('provide a valid link.');
    const $ = cheerio.load(data.data);
    if (/^(https?:\/\/)?(www\.)?(facebook\.com|fb\.watch)\/.+/i.test(url)) {
      const thumb = $('img').attr('src');
      let links = [];
      $('table tbody tr').each((_, el) => {
        const quality = $(el).find('.video-quality').text().trim();
        const link = $(el).find('a.download-link-fb').attr('href');
        if (quality && link) links.push({ quality, link });
      });
      if (links.length > 0) return { platform: 'facebook', type: 'video', thumb, media: links[0].link };
      else if (thumb) return { platform: 'facebook', type: 'image', media: thumb };
      else throw new Error('media is invalid.');
    } else if (/^(https?:\/\/)?(www\.)?(instagram\.com\/(p|reel)\/).+/i.test(url)) {
      const video = $('a[title="Download Video"]').attr('href');
      const image = $('img').attr('src');
      if (video) return { platform: 'instagram', type: 'video', media: video };
      else if (image) return { platform: 'instagram', type: 'image', media: image };
      else throw new Error('Media invalid.');
    } else {
      throw new Error('provide a valid url or link.');
    }
  } catch (error) {
    return { error: error.message };
  }
}

let eagleplug = async (m, { reply, conn, args }) => {
  if (!args[0]) return reply('🔗 Provide a Facebook or Instagram link!');
  try {
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });
    let res = await yt5sIo(args[0]);
    if (res.error) {
      await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
      return reply(`⚠ *Error:* ${res.error}`);
    }
    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });
    if (res.type === 'video') {
      await conn.sendMessage(m.chat, { video: { url: res.media }, caption: '✅ *Downloaded by ZYNEX!*' }, { quoted: m });
    } else if (res.type === 'image') {
      await conn.sendMessage(m.chat, { image: { url: res.media }, caption: '✅ *Downloaded by ZYNEX!*' }, { quoted: m });
    }
  } catch (error) {
    console.error(error);
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
    reply('Failed to get media.');
  }
};

eagleplug.command = ['ig', 'instagram', 'igdl'];
eagleplug.tags = ['media'];
eagleplug.help = ['igdl <instagram link>'];

module.exports = eagleplug;
