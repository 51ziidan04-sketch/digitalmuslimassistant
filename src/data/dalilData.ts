export interface DalilVerse {
  id: string;
  sectionId: 'time' | 'worship' | 'social' | 'dzikir';
  sectionTitle: string;
  surahRef: string;
  subtitle?: string;
  repeatLabel?: string;
  timeOfDay?: 'both' | 'morning' | 'afternoon';
  arabic: string;
  arabicAfternoon?: string;
  translation: string;
  translationAfternoon?: string;
  note?: string;
}

export interface DalilSection {
  id: 'time' | 'worship' | 'social' | 'dzikir';
  number: string;
  title: string;
  shortLabel: string;
  sourceAttribution?: string;
  verses: DalilVerse[];
}

export const DALIL_SECTIONS: DalilSection[] = [
  {
    id: 'time',
    number: '01',
    title: 'Warning Against Wasting Time',
    shortLabel: 'Guarding Time',
    verses: [
      {
        id: 'dalil-asr',
        sectionId: 'time',
        sectionTitle: 'Warning Against Wasting Time',
        surahRef: 'Surah Al-‘Asr (103): 1–3',
        arabic:
          'وَالْعَصْرِ ﴿١﴾ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ ﴿٢﴾ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ ﴿٣﴾',
        translation:
          'By time, indeed, mankind is in loss, except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.',
      },
      {
        id: 'dalil-muminun',
        sectionId: 'time',
        sectionTitle: 'Warning Against Wasting Time',
        surahRef: 'Surah Al-Mu’minun (23): 1–3',
        arabic:
          'قَدْ أَفْلَحَ الْمُؤْمِنُونَ ﴿١﴾ الَّذِينَ هُمْ فِي صَلَاتِهِمْ خَاشِعُونَ ﴿٢﴾ وَالَّذِينَ هُمْ عَنِ اللَّغْوِ مُعْرِضُونَ ﴿٣﴾',
        translation:
          'Certainly will the believers have succeeded: They who are during their prayer humbly submissive, and they who turn away from ill speech [and vain, useless activities].',
      },
      {
        id: 'dalil-inshirah',
        sectionId: 'time',
        sectionTitle: 'Warning Against Wasting Time',
        surahRef: 'Surah Al-Inshirah (94): 7–8',
        arabic: 'فَإِذَا فَرَغْتَ فَانصَبْ ﴿٧﴾ وَإِلَىٰ رَبِّكَ فَارْغَب ﴿٨﴾',
        translation:
          'So when you have finished [your duties], then stand up [for worship]. And to your Lord direct [your] longing.',
      },
    ],
  },
  {
    id: 'worship',
    number: '02',
    title: 'Prioritizing Worship Over Worldly Distractions',
    shortLabel: 'Prioritizing Worship',
    verses: [
      {
        id: 'dalil-munafiqun',
        sectionId: 'worship',
        sectionTitle: 'Prioritizing Worship Over Worldly Distractions',
        surahRef: 'Surah Al-Munafiqun (63): 9',
        arabic:
          'يَا أَيُّهَا الَّذِينَ آمَنُوا لَا تُلْهِكُمْ أَمْوَالُكُمْ وَلَا أَوْلَادُكُمْ عَن ذِكْرِ اللَّهِ ۚ وَمَن يَفْعَلْ ذَٰلِكَ فَأُولَٰئِكَ هُمُ الْخَاسِرُونَ ﴿٩﴾',
        translation:
          'O you who have believed, let not your wealth and your children divert you from the remembrance of Allah. And whoever does that - then those are the losers.',
        note: 'Scholars note this includes all worldly possessions and devices.',
      },
      {
        id: 'dalil-nur-37',
        sectionId: 'worship',
        sectionTitle: 'Prioritizing Worship Over Worldly Distractions',
        surahRef: 'Surah An-Nur (24): 37',
        arabic:
          'رِجَالٌ لَّا تُلْهِيهِمْ تِجَارَةٌ وَلَا بَيْعٌ عَن ذِكْرِ اللَّهِ وَإِقَامِ الصَّلَاةِ وَإِيتَاءِ الزَّكَاةِ ۙ يَخَافُونَ يَوْمًا تَتَقَلَّبُ فِيهِ الْقُلُوبُ وَالْأَبْصَارُ ﴿٣٧﴾',
        translation:
          '[Are] men whom neither commerce nor sale distracts from the remembrance of Allah and performance of prayer and giving of zakah. They fear a Day in which the hearts and eyes will [fearfully] turn about.',
      },
      {
        id: 'dalil-maun',
        sectionId: 'worship',
        sectionTitle: 'Prioritizing Worship Over Worldly Distractions',
        surahRef: 'Surah Al-Ma’un (107): 4–5',
        arabic:
          'فَوَيْلٌ لِّلْمُصَلِّينَ ﴿٤﴾ الَّذِينَ هُمْ عَن صَلَاتِهِمْ سَاهُونَ ﴿٥﴾',
        translation:
          'So woe to those who pray [but] who are heedless of their prayer [delaying or neglecting it].',
      },
    ],
  },
  {
    id: 'social',
    number: '03',
    title: 'Social Media Ethics (Guarding Fingers, Eyes, and Information)',
    shortLabel: 'Social Media Ethics',
    verses: [
      {
        id: 'dalil-isra',
        sectionId: 'social',
        sectionTitle: 'Social Media Ethics (Guarding Fingers, Eyes, and Information)',
        surahRef: 'Surah Al-Isra’ (17): 36',
        arabic:
          'وَلَا تَقْفُ مَا لَيْسَ لَكَ بِهِ عِلْمٌ ۚ إِنَّ السَّمْعَ وَالْبَصَرَ وَالْفُؤَادَ كُلُّ أُولَٰئِكَ كَانَ عَنْهُ مَسْئُولًا ﴿٣٦﴾',
        translation:
          'And do not pursue that of which you have no knowledge. Indeed, the hearing, the sight and the heart - about all those [one] will be questioned.',
      },
      {
        id: 'dalil-qaf',
        sectionId: 'social',
        sectionTitle: 'Social Media Ethics (Guarding Fingers, Eyes, and Information)',
        surahRef: 'Surah Qaf (50): 18',
        arabic: 'مَّا يَلْفِظُ مِن قَوْلٍ إِلَّا لَدَيْهِ رَقِيبٌ عَتِيدٌ ﴿١٨﴾',
        translation:
          'Man does not utter any word except that with him is an observer prepared [to record].',
        note: 'Applies to typing, commenting, and posting.',
      },
      {
        id: 'dalil-hujurat-6',
        sectionId: 'social',
        sectionTitle: 'Social Media Ethics (Guarding Fingers, Eyes, and Information)',
        surahRef: 'Surah Al-Hujurat (49): 6',
        subtitle: 'Fact-Checking / Tabayyun',
        arabic:
          'يَا أَيُّهَا الَّذِينَ آمَنُوا إِن جَاءَكُمْ فَاسِقٌ بِنَبَإٍ فَتَبَيَّنُوا أَن تُصِيبُوا قَوْمًا بِجَهَالَةٍ فَتُصْبِحُوا عَلَىٰ مَا فَعَلْتُمْ نَادِمِينَ ﴿٦﴾',
        translation:
          'O you who have believed, if there comes to you a disobedient one with information, investigate, lest you harm a people out of ignorance and become, over what you have done, regretful.',
      },
      {
        id: 'dalil-hujurat-11-12',
        sectionId: 'social',
        sectionTitle: 'Social Media Ethics (Guarding Fingers, Eyes, and Information)',
        surahRef: 'Surah Al-Hujurat (49): 11–12',
        subtitle: 'Against Cyberbullying, Mockery, Suspicion, and Backbiting',
        arabic:
          'يَا أَيُّهَا الَّذِينَ آمَنُوا لَا يَسْخَرْ قَوْمٌ مِّن قَوْمٍ عَسَىٰ أَن يَكُونُوا خَيْرًا مِّنْهُمْ وَلَا نِسَاءٌ مِّن نِّسَاءٍ عَسَىٰ أَن يَكُنَّ خَيْرًا مِّنْهُنَّ ۖ وَلَا تَلْمِزُوا أَنفُسَكُمْ وَلَا تَنَابَزُوا بِالْأَلْقَابِ ۖ بِئْسَ الِاسْمُ الْفُسُوقُ بَعْدَ الْإِيمَانِ ۚ وَمَن لَّمْ يَتُبْ فَأُولَٰئِكَ هُمُ الظَّالِمُونَ ﴿١١﴾ يَا أَيُّهَا الَّذِينَ آمَنُوا اجْتَنِبُوا كَثِيرًا مِّنَ الظَّنِّ إِنَّ بَعْضَ الظَّنِّ إِثْمٌ ۖ وَلَا تَجَسَّسُوا وَلَا يَغْتَب بَّعْضُكُم بَعْضًا ۚ أَيُحِبُّ أَحَدُكُمْ أَن يَأْكُلَ لَحْمَ أَخِيهِ مَيْتًا فَكَرِهْتُمُوهُ ۚ وَاتَّقُوا اللَّهَ ۚ إِنَّ اللَّهَ تَوَّابٌ رَّحِيمٌ ﴿١٢﴾',
        translation:
          'O you who have believed, let not a people ridicule [another] people; perhaps they may be better than them; nor let women ridicule [other] women; perhaps they may be better than them. And do not insult one another and do not call each other by [offensive] nicknames... O you who have believed, avoid much [negative] assumption. Indeed, some assumption is sin. And do not spy or backbite each other...',
      },
      {
        id: 'dalil-nur-30',
        sectionId: 'social',
        sectionTitle: 'Social Media Ethics (Guarding Fingers, Eyes, and Information)',
        surahRef: 'Surah An-Nur (24): 30',
        subtitle: 'Lowering the Gaze Online',
        arabic:
          'قُل لِّلْمُؤْمِنِينَ يَغُضُّوا مِنْ أَبْصَارِهِمْ وَيَحْفَظُوا فُرُوجَهُمْ ۚ ذَٰلِكَ أَزْكَىٰ لَهُمْ ۗ إِنَّ اللَّهَ خَبِيرٌ بِمَا يَصْنَعُونَ ﴿٣٠﴾',
        translation:
          'Tell the believing men to reduce [some] of their vision and guard their private parts. That is purer for them. Indeed, Allah is Acquainted with what they do.',
      },
    ],
  },
  {
    id: 'dzikir',
    number: '04',
    title: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
    shortLabel: 'Dzikir Pagi Petang',
    sourceAttribution:
      "Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani — Hisnul Muslim (Chapter 27: Morning & Evening Adhkar)",
    verses: [
      {
        id: 'dzikir-ayat-kursi',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Surah Al-Baqarah (2): 255 — Ayat al-Kursi',
        subtitle: 'Shield & Protection Until the Next Prayer Window',
        repeatLabel: '1x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
        translation:
          'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 75); HR. An-Nasa'i ('Amalul Yaum wal-Lailah no. 960), At-Tabarani (Al-Mu'jam Al-Kabir no. 541), and Al-Hakim (1/562; authenticated by Al-Albani in Sahih at-Targhib 1/273).",
      },
      {
        id: 'dzikir-muawwidzat',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Surah Al-Ikhlas (112), Al-Falaq (113) & An-Nas (114)',
        subtitle: 'Al-Mu’awwidzat (The Three Protecting Surahs)',
        repeatLabel: '3x Each · Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'قُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ اللَّهُ الصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ﴿٤﴾ ۝ قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ﴿١﴾ مِن شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ﴿٤﴾ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾ ۝ قُلْ أَعُوذُ بِرَبِّ النَّاسِ ﴿١﴾ مَلِكِ النَّاسِ ﴿٢﴾ إِلَٰهِ النَّاسِ ﴿٣﴾ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ﴿٤﴾ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ﴿٥﴾ مِنَ الْجِنَّةِ وَالنَّاسِ ﴿٦﴾',
        translation:
          'Recite Surah Al-Ikhlas, Surah Al-Falaq, and Surah An-Nas three times in the morning and three times in the afternoon/evening — affirming Allah’s absolute Oneness and seeking refuge in Him from all visible and hidden harm.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 76); HR. Abu Dawud (4/322 no. 5082), At-Tirmidzi (5/567 no. 3575), and An-Nasa'i (8/250); graded Hasan Sahih.",
      },
      {
        id: 'dzikir-asbahna-amsayna',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Entering Morning & Afternoon (HR. Muslim 2723)',
        subtitle: 'Asbahna wa Asbahal Mulku Lillah / Amsayna wa Amsal Mulku Lillah',
        repeatLabel: '1x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
        arabicAfternoon:
          'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَٰذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَٰذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
        translation:
          'We have reached the morning and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah, alone, without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent. My Lord, I ask You for the good of this day and the good of what follows it, and I seek refuge in You from the evil of this day and the evil of what follows it. My Lord, I seek refuge in You from laziness and senile old age, and from torment in the Fire and torment in the grave.',
        translationAfternoon:
          'We have reached the evening and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah, alone, without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent. My Lord, I ask You for the good of this night and the good of what follows it, and I seek refuge in You from the evil of this night and the evil of what follows it. My Lord, I seek refuge in You from laziness and senile old age, and from torment in the Fire and torment in the grave.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 77); HR. Muslim (4/2088 no. 2723), Abu Dawud (no. 5071), and At-Tirmidzi (no. 3390).",
      },
      {
        id: 'dzikir-bika-asbahna',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'By Your Leave We Enter Morning & Evening (HR. At-Tirmidzi 3391)',
        subtitle: 'Allahumma Bika Asbahna / Allahumma Bika Amsayna',
        repeatLabel: '1x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
        arabicAfternoon:
          'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
        translation:
          'O Allah, by Your leave we have reached the morning and by Your leave we have reached the evening, by Your leave we live and die, and unto You is our resurrection.',
        translationAfternoon:
          'O Allah, by Your leave we have reached the evening and by Your leave we have reached the morning, by Your leave we live and die, and unto You is our final return.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 78); HR. At-Tirmidzi (5/466 no. 3391), Abu Dawud (no. 5068), and Ibn Majah (no. 3868); Sahih.",
      },
      {
        id: 'dzikir-sayyidul-istighfar',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Sayyidul Istighfar (HR. Al-Bukhari 6306)',
        subtitle: 'Master Supplication for Seeking Forgiveness',
        repeatLabel: '1x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
        translation:
          'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide to Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for verily none can forgive sins except You.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 79); HR. Al-Bukhari (7/150 no. 6306). Whoever recites it with conviction in the morning or evening and passes away before the next window enters Paradise.",
      },
      {
        id: 'dzikir-usyhiduka',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Bearing Witness to Tawhid (HR. Abu Dawud 5069)',
        subtitle: 'Allahumma Inni Asbahtu / Amsaytu Usyhiduka',
        repeatLabel: '4x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَٰهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ',
        arabicAfternoon:
          'اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللَّهُ لَا إِلَٰهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ',
        translation:
          'O Allah, verily I have reached the morning and call on You, the bearers of Your Throne, Your angels, and all of Your creation to witness that You are Allah, none has the right to be worshipped except You alone, without partner, and that Muhammad is Your servant and Messenger.',
        translationAfternoon:
          'O Allah, verily I have reached the evening and call on You, the bearers of Your Throne, Your angels, and all of Your creation to witness that You are Allah, none has the right to be worshipped except You alone, without partner, and that Muhammad is Your servant and Messenger.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 80); HR. Abu Dawud (4/317 no. 5069), Al-Bukhari in Al-Adab Al-Mufrad (no. 1201), and An-Nasa'i ('Amalul Yaum wal-Lailah no. 9). Recite four times morning and afternoon.",
      },
      {
        id: 'dzikir-nimah-syukr',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Gratitude for Every Blessing (HR. Abu Dawud 5073)',
        subtitle: "Allahumma Ma Asbaha / Ma Amsa Bi min Ni'matin",
        repeatLabel: '1x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ',
        arabicAfternoon:
          'اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ',
        translation:
          'O Allah, whatever blessing I or any of Your creation have risen upon this morning is from You alone, without partner; so for You is all praise and unto You all thanks.',
        translationAfternoon:
          'O Allah, whatever blessing I or any of Your creation have entered upon this evening is from You alone, without partner; so for You is all praise and unto You all thanks.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 81); HR. Abu Dawud (4/318 no. 5073), An-Nasa'i ('Amalul Yaum wal-Lailah no. 7), and Ibn Hibban (Mawarid no. 2361).",
      },
      {
        id: 'dzikir-afiyah-body',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Asking for Well-Being in Body, Hearing & Sight (HR. Abu Dawud 5090)',
        subtitle: "Allahumma 'Afini fi Badani, Sam'i, wa Basari",
        repeatLabel: '3x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَٰهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَٰهَ إِلَّا أَنْتَ',
        translation:
          'O Allah, grant my body health, O Allah, grant my hearing health, O Allah, grant my sight health; none has the right to be worshipped except You. O Allah, I seek refuge in You from disbelief and poverty, and I seek refuge in You from the punishment of the grave; none has the right to be worshipped except You.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 82); HR. Abu Dawud (4/324 no. 5090), Ahmad (5/42), An-Nasa'i ('Amalul Yaum wal-Lailah no. 22), and Al-Bukhari in Al-Adab Al-Mufrad (no. 701).",
      },
      {
        id: 'dzikir-hasbiyallah',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Surah At-Taubah (9): 129 (HR. Abu Dawud 5081)',
        subtitle: 'Hasbiyallahu La Ilaha Illa Huwa — Tawakkal',
        repeatLabel: '7x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
        translation:
          'Sufficient for me is Allah; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 83); HR. Ibn As-Sunni ('Amalul Yaum wal-Lailah no. 71) and Abu Dawud (4/321 no. 5081). Whoever recites it seven times morning and evening, Allah suffices them in all matters of this world and the next.",
      },
      {
        id: 'dzikir-afwa-wal-afiyah',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: "Asking for Safety & Protection (HR. Abu Dawud 5074 & Ibn Majah 3871)",
        subtitle: "Allahumma Inni As'alukal 'Afwa wal-'Afiyah",
        repeatLabel: '1x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي',
        translation:
          'O Allah, I ask You for pardon and well-being in this life and the next. O Allah, I ask You for pardon and well-being in my religion, my worldly affairs, my family, and my wealth. O Allah, conceal my faults and calm my fears. O Allah, guard me from before me and behind me, from my right and my left, and from above me, and I seek refuge in Your greatness from being struck unexpectedly from beneath me.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 84); HR. Abu Dawud (no. 5074), Ibn Majah (no. 3871), and Ahmad (2/25); Sahih.",
      },
      {
        id: 'dzikir-alimal-ghaib',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Refuge from Evil of Self & Shaytan (HR. At-Tirmidzi 3392)',
        subtitle: "Allahumma 'Alimal Ghaibi wasy-Syahadah",
        repeatLabel: '1x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ',
        translation:
          'O Allah, Knower of the unseen and the seen, Creator of the heavens and the earth, Lord and Sovereign of all things, I bear witness that none has the right to be worshipped except You. I seek refuge in You from the evil of my own soul and from the evil of Shaytan and his snares of shirk, and from bringing evil upon myself or dragging it upon another Muslim.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 85); HR. At-Tirmidzi (no. 3392), Abu Dawud (no. 5067), and Ahmad (1/9); Sahih.",
      },
      {
        id: 'dzikir-bismillah-protection',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Protection in Allah’s Name (HR. Abu Dawud 5088 & At-Tirmidzi 3388)',
        subtitle: "Bismillahilladzi La Yadurru Ma'asmihi Syai'un",
        repeatLabel: '3x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
        translation:
          'In the Name of Allah, with Whose Name nothing on the earth or in the heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 86); HR. Abu Dawud (4/323 no. 5088), At-Tirmidzi (5/465 no. 3388), Ibn Majah (no. 3869), and Ahmad (1/41). Whoever recites it three times morning and afternoon will not be harmed by anything.",
      },
      {
        id: 'dzikir-radhitu',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Contentment with Allah, Islam & Muhammad ﷺ (HR. Abu Dawud 5072)',
        subtitle: 'Radhitu Billahi Rabba wa bil-Islami Dina',
        repeatLabel: '3x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
        translation:
          'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (peace and blessings of Allah be upon him) as my Prophet.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 87); HR. Ahmad (4/337), An-Nasa'i ('Amalul Yaum wal-Lailah no. 4), Abu Dawud (4/318 no. 5072), and At-Tirmidzi (5/465 no. 3389).",
      },
      {
        id: 'dzikir-ya-hayyu',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Seeking Allah’s Rectification (HR. Al-Hakim 1/545)',
        subtitle: 'Ya Hayyu Ya Qayyum bi-Rahmatika Astaghith',
        repeatLabel: '1x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
        translation:
          'O Ever-Living, O Sustainer and Protector of all that exists, by Your mercy I seek relief; rectify for me all of my affairs and do not leave me to myself even for the blink of an eye.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 88); HR. Al-Hakim (1/545), An-Nasa'i ('Amalul Yaum wal-Lailah no. 575), and Al-Bazzar (no. 3107); graded Hasan by Al-Albani in Sahih at-Targhib (1/273).",
      },
      {
        id: 'dzikir-fitratil-islam',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Upon the Fitrah of Islam (HR. Ahmad 3/406–407)',
        subtitle: "Asbahna / Amsayna 'ala Fitratil Islam",
        repeatLabel: '1x Morning & Afternoon',
        timeOfDay: 'both',
        arabic:
          'أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ',
        arabicAfternoon:
          'أَمْسَيْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ',
        translation:
          'We have reached the morning upon the natural religion of Islam, the word of pure devotion (La ilaha illallah), the religion of our Prophet Muhammad ﷺ, and the faith of our forefather Ibrahim — upright and submitting to Allah, and never of the polytheists.',
        translationAfternoon:
          'We have reached the evening upon the natural religion of Islam, the word of pure devotion (La ilaha illallah), the religion of our Prophet Muhammad ﷺ, and the faith of our forefather Ibrahim — upright and submitting to Allah, and never of the polytheists.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 90); HR. Ahmad (3/406–407), Ibn As-Sunni (no. 34), and An-Nasa'i ('Amalul Yaum wal-Lailah nos. 1–2).",
      },
      {
        id: 'dzikir-subhanallahi-bihamdihi-100',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Glorifying Allah 100 Times (HR. Muslim 2692)',
        subtitle: 'SubhanAllahi wa Bihamdihi',
        repeatLabel: '100x Morning & Afternoon',
        timeOfDay: 'both',
        arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
        translation: 'Glory be to Allah and praise be to Him.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 91); HR. Muslim (4/2071 no. 2692). Whoever recites it 100 times in the morning and 100 times in the afternoon/evening, none will bring better on the Day of Resurrection except one who recited as much or more.",
      },
      {
        id: 'dzikir-tahlil-10-100',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Tahlil & Sovereignty of Allah (HR. Al-Bukhari 3293 & Muslim 2691)',
        subtitle: 'La Ilaha Illallahu Wahdahu La Syarika Lah',
        repeatLabel: '10x (or 100x Morning) · 10x Afternoon',
        timeOfDay: 'both',
        arabic:
          'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
        translation:
          'None has the right to be worshipped except Allah alone, without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim nos. 92–94); HR. Al-Bukhari (4/95 no. 3293), Muslim (4/2071 no. 2691), Abu Dawud (no. 5077), and Ibn Majah (no. 3867).",
      },
      {
        id: 'dzikir-adada-khalqihi',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Morning Tasbih (HR. Muslim 2726)',
        subtitle: "SubhanAllahi wa Bihamdihi: 'Adada Khalqihi",
        repeatLabel: '3x Morning Only',
        timeOfDay: 'morning',
        arabic:
          'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ: عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ',
        translation:
          'Glory be to Allah and praise be to Him: by the multitude of His creation, by His pleasure, by the weight of His Throne, and by the ink of His words.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 95); HR. Muslim (4/2090 no. 2726). Specifically recited three times in the morning.",
      },
      {
        id: 'dzikir-ilman-nafian',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Supplication After Fajr Salam (HR. Ibn Majah 925)',
        subtitle: "Allahumma Inni As'aluka 'Ilman Nafi'an",
        repeatLabel: '1x Morning Only (After Fajr)',
        timeOfDay: 'morning',
        arabic:
          'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
        translation:
          'O Allah, I ask You for beneficial knowledge, good and lawful provision, and righteous deeds that are accepted.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 96); HR. Ibn Majah (no. 925), Ahmad (6/305, 322), and An-Nasa'i ('Amalul Yaum wal-Lailah no. 102).",
      },
      {
        id: 'dzikir-istighfar-100',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Daily Istighfar & Repentance (HR. Al-Bukhari 6307 & Muslim 2702)',
        subtitle: 'Astaghfirullaha wa Atubu Ilayh',
        repeatLabel: '100x Daily (Morning & Afternoon)',
        timeOfDay: 'both',
        arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
        translation: 'I seek the forgiveness of Allah and repent unto Him.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 97); HR. Al-Bukhari (Fath al-Bari 11/101 no. 6307) and Muslim (4/2075 no. 2702).",
      },
      {
        id: 'dzikir-kalimatillah-evening',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Afternoon / Evening Protection (HR. Muslim 2709)',
        subtitle: "A'udzu bi-Kalimatillahit-Tammati min Syarri Ma Khalaq",
        repeatLabel: '3x Afternoon / Evening Only',
        timeOfDay: 'afternoon',
        arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
        translation:
          'I seek refuge in the perfect words of Allah from the evil of whatever He has created.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 98); HR. Muslim (4/2080 no. 2709), At-Tirmidzi (no. 3604), and Ahmad (2/290). Specifically recited three times in the afternoon/evening.",
      },
      {
        id: 'dzikir-shalawat-10',
        sectionId: 'dzikir',
        sectionTitle: 'Dzikir Pagi & Petang (Morning & Afternoon Adhkar)',
        surahRef: 'Shalawat Upon the Prophet ﷺ (HR. At-Tabarani)',
        subtitle: 'Allahumma Shalli wa Sallim ‘ala Nabiyyina Muhammad',
        repeatLabel: '10x Morning & Afternoon',
        timeOfDay: 'both',
        arabic: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
        translation: 'O Allah, send Your peace and blessings upon our Prophet Muhammad.',
        note: "Source: Syaikh Sa'id bin 'Ali bin Wahf Al-Qahtani (Hisnul Muslim no. 99); HR. At-Tabarani (Majma' az-Zawa'id 10/120), graded Hasan by Al-Albani in Sahih at-Targhib (no. 656). Recite 10 times in the morning and 10 times in the afternoon/evening.",
      },
    ],
  },
];
