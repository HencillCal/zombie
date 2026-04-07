const axios = require('axios');
const { S } = require('../library/lib/style');
const QURAN_API = 'https://api.alquran.cloud/v1';

const SURAH_NAMES = ['Al-Fatihah','Al-Baqarah','Ali \'Imran','An-Nisa','Al-Ma\'idah','Al-An\'am','Al-A\'raf','Al-Anfal','At-Tawbah','Yunus','Hud','Yusuf','Ar-Ra\'d','Ibrahim','Al-Hijr','An-Nahl','Al-Isra','Al-Kahf','Maryam','Ta-Ha','Al-Anbiya','Al-Hajj','Al-Mu\'minun','An-Nur','Al-Furqan','Ash-Shu\'ara','An-Naml','Al-Qasas','Al-\'Ankabut','Ar-Rum','Luqman','As-Sajdah','Al-Ahzab','Saba','Fatir','Ya-Sin','As-Saffat','Sad','Az-Zumar','Ghafir','Fussilat','Ash-Shura','Az-Zukhruf','Ad-Dukhan','Al-Jathiyah','Al-Ahqaf','Muhammad','Al-Fath','Al-Hujurat','Qaf','Adh-Dhariyat','At-Tur','An-Najm','Al-Qamar','Ar-Rahman','Al-Waqi\'ah','Al-Hadid','Al-Mujadila','Al-Hashr','Al-Mumtahanah','As-Saf','Al-Jumu\'ah','Al-Munafiqun','At-Taghabun','At-Talaq','At-Tahrim','Al-Mulk','Al-Qalam','Al-Haqqah','Al-Ma\'arij','Nuh','Al-Jinn','Al-Muzzammil','Al-Muddaththir','Al-Qiyamah','Al-Insan','Al-Mursalat','An-Naba\'','An-Nazi\'at','\'Abasa','At-Takwir','Al-Infitar','Al-Mutaffifin','Al-Inshiqaq','Al-Buruj','At-Tariq','Al-A\'la','Al-Ghashiyah','Al-Fajr','Al-Balad','Ash-Shams','Al-Layl','Ad-Duhaa','Ash-Sharh','At-Tin','Al-\'Alaq','Al-Qadr','Al-Bayyinah','Az-Zalzalah','Al-\'Adiyat','Al-Qari\'ah','At-Takathur','Al-\'Asr','Al-Humazah','Al-Fil','Quraysh','Al-Ma\'un','Al-Kawthar','Al-Kafirun','An-Nasr','Al-Masad','Al-Ikhlas','Al-Falaq','An-Nas'];

let eagleplug = async (m, { conn, reply, command, q, args, prefix }) => {

    // ── quran / muslim ────────────────────────────────────────────────
    if (['quran', 'muslim'].includes(command)) {
        if (!q && !args[0]) {
            const list = SURAH_NAMES.slice(0, 20).map((s, i) => `┃❍ ${i+1}. ${s}`).join('\n');
            return reply(`╭══〘 *📖 AL-QURAN* 〙═⊷\n┃❍ *Usage:* ${prefix}surah <number>\n┃❍ *Example:* ${prefix}surah 1\n┃❍ *Total Surahs:* 114\n${list}\n┃❍ _...and 94 more_\n╰══════════════════`);
        }
        const num = parseInt(args[0] || q);
        if (!num || num < 1 || num > 114) return reply(S('⚠️ Invalid Surah', ['*Range:* 1-114']));
        await reply(S('⏳ Fetching Surah...', []));
        try {
            const res = await axios.get(`${QURAN_API}/surah/${num}/en.asad`, { timeout: 15000 });
            const surah = res.data?.data;
            const ayahs = surah?.ayahs?.slice(0, 5).map(a => `[${a.numberInSurah}] ${a.text}`).join('\n\n');
            return reply(`╭══〘 *📖 ${surah.name} (${surah.englishName})* 〙═⊷\n┃❍ *Translation:* ${surah.englishNameTranslation}\n┃❍ *Type:* ${surah.revelationType}\n┃❍ *Verses:* ${surah.numberOfAyahs}\n╰══════════════════\n\n${ayahs}\n\n_First 5 ayahs shown. Use ${prefix}ayah ${num}:<number> for specific verse_`);
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── surah / alquran / quranread ───────────────────────────────────
    if (['surah', 'alquran', 'quranread'].includes(command)) {
        const input = q || args.join(' ');
        if (!input) return reply(S('📖 Surah', [`*Usage:* ${prefix}${command} <surah number>`, `*Example:* ${prefix}surah 36`]));
        const num = parseInt(input);
        if (!num || num < 1 || num > 114) return reply(S('⚠️ Invalid', ['*Valid range:* 1-114']));
        await reply(S('⏳ Loading Surah...', []));
        try {
            const [arabic, english] = await Promise.all([
                axios.get(`${QURAN_API}/surah/${num}`, { timeout: 15000 }),
                axios.get(`${QURAN_API}/surah/${num}/en.asad`, { timeout: 15000 }),
            ]);
            const ar = arabic.data?.data;
            const en = english.data?.data;
            const verses = en.ayahs?.slice(0, 5).map((a, i) => `┃❍ *[${a.numberInSurah}]* ${ar.ayahs[i]?.text || ''}\n┃❍ _(${a.text})_`).join('\n\n');
            return reply(`╭══〘 *📖 ${ar.name} — ${ar.englishName}* 〙═⊷\n┃❍ *Meaning:* ${ar.englishNameTranslation}\n┃❍ *Ayahs:* ${ar.numberOfAyahs}\n╰══════════════════\n\n${verses}\n\n_Showing 5/${ar.numberOfAyahs} ayahs_`);
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }

    // ── ayah ──────────────────────────────────────────────────────────
    if (command === 'ayah') {
        const input = q || args.join(' ');
        if (!input) return reply(S('📖 Ayah', [`*Usage:* ${prefix}ayah <surah>:<ayah>`, `*Example:* ${prefix}ayah 2:255`]));
        const match = input.match(/(\d+):(\d+)/);
        if (!match) return reply(S('⚠️ Format Error', [`*Format:* ${prefix}ayah <surah>:<ayah>`, `*Example:* ${prefix}ayah 2:255`]));
        const [, surah, ayah] = match;
        await reply(S('⏳ Fetching Ayah...', []));
        try {
            const [ar, en] = await Promise.all([
                axios.get(`${QURAN_API}/ayah/${surah}:${ayah}`, { timeout: 15000 }),
                axios.get(`${QURAN_API}/ayah/${surah}:${ayah}/en.asad`, { timeout: 15000 }),
            ]);
            return reply(S(`📖 Surah ${surah} Ayah ${ayah}`, [
                `*Arabic:* ${ar.data?.data?.text}`,
                `*Translation:* ${en.data?.data?.text}`,
                `*Surah:* ${SURAH_NAMES[parseInt(surah)-1] || surah}`,
                `*Juz:* ${ar.data?.data?.juz}`,
            ]));
        } catch (e) {
            return reply(S('⚠️ Not Found', [`*Reason:* ${e.message}`]));
        }
    }

    // ── mp3quran / audiosurah ─────────────────────────────────────────
    if (['mp3quran', 'audiosurah'].includes(command)) {
        const num = parseInt(args[0] || q);
        if (!num || num < 1 || num > 114) return reply(S('🔊 Audio Surah', [`*Usage:* ${prefix}${command} <surah number>`, `*Example:* ${prefix}mp3quran 1`, `*Range:* 1-114`]));
        await reply(S('⏳ Fetching Audio...', []));
        try {
            const padded = String(num).padStart(3, '0');
            const audioUrl = `https://download.quranicaudio.com/quran/mishaari_raashid_al-3afaasee/${padded}.mp3`;
            await conn.sendMessage(m.chat, {
                audio: { url: audioUrl },
                mimetype: 'audio/mpeg',
                ptt: false,
                fileName: `Surah_${num}_${SURAH_NAMES[num-1] || ''}.mp3`,
            }, { quoted: m });
        } catch (e) {
            return reply(S('⚠️ Failed', [`*Reason:* ${e.message}`]));
        }
    }
};

eagleplug.help = ['quran'];
eagleplug.tags = ['religion'];
eagleplug.command = ['quran', 'muslim', 'surah', 'alquran', 'quranread', 'ayah', 'mp3quran', 'audiosurah'];
module.exports = eagleplug;
