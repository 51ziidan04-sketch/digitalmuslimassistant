import { DetoxChallenge, IslamicReminder } from '../types';

export const ISLAMIC_REMINDERS: IslamicReminder[] = [
  {
    id: 'rem-asr',
    text: 'By time, indeed, mankind is in loss, except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.',
    source: 'Quran, Surah Al-Asr (103:1–3)',
    theme: 'Stewardship of Time',
    reflectionTip: 'Ask before unlocking your phone: will the next 10 minutes bring benefit or distraction?',
  },
  {
    id: 'rem-bukhari-five',
    text: 'Take advantage of five before five: your youth before your old age, your health before your sickness, your wealth before your poverty, your free time before your busyness, and your life before your death.',
    source: 'Sahih al-Jami (al-Hakim, authenticated)',
    theme: 'Mindful Youth',
    reflectionTip: 'Protect your prime evening hours from mindless scrolling so they remain full of barakah.',
  },
  {
    id: 'rem-tirmidhi-concern',
    text: 'Part of the perfection of a person’s Islam is their leaving alone that which does not concern them.',
    source: 'Jami at-Tirmidhi 2317 (Hasan)',
    theme: 'Digital Restraint',
    reflectionTip: 'Unfollow accounts that fuel comparison, drama, or idle curiosity.',
  },
  {
    id: 'rem-isra-accountability',
    text: 'Do not pursue that of which you have no knowledge. Indeed, the hearing, the sight, and the heart — about all those one will be questioned.',
    source: 'Quran, Surah Al-Isra (17:36)',
    theme: 'Information Integrity & Tabayyun',
    reflectionTip: 'Verify every headline, quote, or AI output before sharing it with friends or family.',
  },
  {
    id: 'rem-hujurat-suspicion',
    text: 'O you who have believed, avoid much suspicion. Indeed, some suspicion is sin. And do not spy or backbite each other.',
    source: 'Quran, Surah Al-Hujurat (49:12)',
    theme: 'Ethical Social Media',
    reflectionTip: 'Keep comment sections free of mockery, rumors, and harsh judgment.',
  },
  {
    id: 'rem-muslim-truth',
    text: 'Truthfulness leads to righteousness, and righteousness leads to Paradise. A man continues to speak the truth until he is recorded with Allah as truthful.',
    source: 'Sahih al-Bukhari 6094 & Sahih Muslim 2607',
    theme: 'Honesty & Responsible AI',
    reflectionTip: 'Use AI tools to clarify concepts and learn deeper—never to falsify your own schoolwork.',
  },
];

export const DEFAULT_CHALLENGES: DetoxChallenge[] = [
  {
    id: 'ch-1',
    title: 'Stay away from social media for 30 minutes',
    description: 'Keep all social feeds closed for a focused 30-minute block during study or family hours.',
    islamicValue: 'Hifz al-Waqt (Guarding Time)',
    durationLabel: '30 min',
    completedDates: [],
  },
  {
    id: 'ch-2',
    title: 'Avoid unnecessary scrolling',
    description: 'Open apps only with a clear intention, complete your task, and close immediately.',
    islamicValue: 'Niyyah (Intentionality)',
    durationLabel: 'All day',
    completedDates: [],
  },
  {
    id: 'ch-3',
    title: 'Study without smartphone distractions',
    description: 'Place your phone in another room or Do Not Disturb mode while completing homework or reading.',
    islamicValue: 'Itqan (Excellence in Effort)',
    durationLabel: '45 min',
    completedDates: [],
  },
  {
    id: 'ch-4',
    title: 'Spend more time reading beneficial content',
    description: 'Read tafsir, Islamic history, a physical book, or verified educational articles instead of short-form reels.',
    islamicValue: 'Ilm Nafi (Beneficial Knowledge)',
    durationLabel: '20 min',
    completedDates: [],
  },
  {
    id: 'ch-5',
    title: 'Spend quality time with family without gadgets',
    description: 'Keep phones face-down and out of reach during meals and family conversations.',
    islamicValue: 'Silat ar-Rahim (Family Bonds)',
    durationLabel: '1 meal / evening',
    completedDates: [],
  },
  {
    id: 'ch-6',
    title: 'Reduce screen exposure before bedtime',
    description: 'Disconnect from screens 45 minutes before sleep to recite evening adhkar and rest peacefully.',
    islamicValue: 'Sakinah (Tranquility)',
    durationLabel: '45 min pre-sleep',
    completedDates: [],
  },
  {
    id: 'ch-7',
    title: 'Replace excessive social media with Dhikr & Quran',
    description: 'Whenever the urge to check feeds hits, recite SubhanAllah, Alhamdulillah, Allahu Akbar or read 1 page of Quran.',
    islamicValue: 'Dhikrullah (Remembrance)',
    durationLabel: 'Daily habit',
    completedDates: [],
  },
];

export const DEFAULT_MONTHLY_HABITS: DetoxChallenge[] = [
  {
    id: 'mh-quran',
    title: 'Reading Quran',
    description: 'Daily tilawah & tafsir reflection instead of idle scrolling.',
    islamicValue: 'Quran & Learning',
    durationLabel: '30-Day Monthly',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'mh-study',
    title: 'Study',
    description: 'Focused academic or skill study within your screen goal.',
    islamicValue: 'Study & Productivity',
    durationLabel: '30-Day Monthly',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'mh-physic',
    title: 'Physical Activity',
    description: 'Offline exercise, walking, or sport away from screens.',
    islamicValue: 'Physic & Health',
    durationLabel: '30-Day Monthly',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'mh-positive',
    title: 'Positive Content',
    description: 'Choose beneficial talks & uplifting feeds over distractions.',
    islamicValue: 'Positive Content',
    durationLabel: '30-Day Monthly',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'mh-other',
    title: 'Other Good Habit',
    description: 'Family presence, dhikr, or offline rest within your daily goal.',
    islamicValue: 'Other',
    durationLabel: '30-Day Monthly',
    completedDates: [],
    isCustom: false,
  },
];

export const DEFAULT_PLANNER_ITEMS: DetoxChallenge[] = [
  // Ibadah Wajib
  {
    id: 'pl-wajib-fajr',
    title: 'Fajr Prayer',
    description: 'Two rakaat obligatory dawn prayer prayed promptly with presence of heart.',
    islamicValue: 'Wajib',
    durationLabel: '04:30 · Dawn',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-wajib-dhuhr',
    title: 'Dhuhr Prayer',
    description: 'Four rakaat midday prayer — pause work or study to answer the call to prayer.',
    islamicValue: 'Wajib',
    durationLabel: '12:05 · Midday',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-wajib-asr',
    title: 'Asr Prayer',
    description: 'Four rakaat afternoon prayer — guard the middle prayer from digital distraction.',
    islamicValue: 'Wajib',
    durationLabel: '15:25 · Afternoon',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-wajib-maghrib',
    title: 'Maghrib Prayer',
    description: 'Three rakaat sunset prayer promptly after sunset without delaying.',
    islamicValue: 'Wajib',
    durationLabel: '18:00 · Sunset',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-wajib-isha',
    title: 'Isha Prayer',
    description: 'Four rakaat night prayer to close the day in worship before sleep.',
    islamicValue: 'Wajib',
    durationLabel: '19:15 · Night',
    completedDates: [],
    isCustom: false,
  },

  // Sunnah Practices
  {
    id: 'pl-sunnah-tahajjud',
    title: 'Tahajjud / Qiyamul Lail',
    description: 'Quiet night prayer and sincere dua in the last third of the night before Fajr.',
    islamicValue: 'Sunnah',
    durationLabel: '03:45 · Pre-Dawn',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-sunnah-adhkar',
    title: 'Morning & Evening Adhkar',
    description: 'Recite prophetic remembrance after Fajr and Asr for tranquility and protection.',
    islamicValue: 'Sunnah',
    durationLabel: 'Morning & Dusk',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-sunnah-dhuha',
    title: 'Dhuha Prayer',
    description: 'Two to four rakaat voluntary morning prayer as gratitude for every blessing.',
    islamicValue: 'Sunnah',
    durationLabel: '08:30 · Morning',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-sunnah-rawatib',
    title: 'Rawatib Sunnah Prayers',
    description: 'Consistent sunnah rakaat before and after the five obligatory prayers.',
    islamicValue: 'Sunnah',
    durationLabel: 'With Fard Salah',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-sunnah-quran',
    title: 'Daily Quran Tilawah & Tadabbur',
    description: 'Read at least one page with reflection away from social media notifications.',
    islamicValue: 'Sunnah',
    durationLabel: '15–20 min · Focus',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-sunnah-afternoon-dzikr',
    title: 'Afternoon Dzikr',
    description: 'Recite afternoon prophetic remembrance (Al-Ma’tsurat) after Asr for tranquility and protection.',
    islamicValue: 'Sunnah',
    durationLabel: '16:00 · After Asr',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-sunnah-murojaah',
    title: 'Murojaah',
    description: 'Review and strengthen previously memorized Quran verses and surahs consistently.',
    islamicValue: 'Sunnah',
    durationLabel: '20 min · Review',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-sunnah-ziyadah',
    title: 'Ziyadah',
    description: 'Memorize new Quran verses daily with careful tajwid and calm, distraction-free focus.',
    islamicValue: 'Sunnah',
    durationLabel: '20 min · New Hifz',
    completedDates: [],
    isCustom: false,
  },

  // Other Purposeful Activities
  {
    id: 'pl-other-study',
    title: 'Focused Study & Beneficial Knowledge',
    description: 'Complete schoolwork, reading, or skill building with sincerity and excellence.',
    islamicValue: 'Other Activity',
    durationLabel: 'Morning / Day',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-other-physic',
    title: 'Physical Activity & Health',
    description: 'Walk, stretch, or exercise outdoors to care for the health entrusted to you.',
    islamicValue: 'Other Activity',
    durationLabel: 'Afternoon · 30m',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-other-family',
    title: 'Family Time & Silaturahmi',
    description: 'Screen-free conversation with family or checking in kindly on relatives.',
    islamicValue: 'Other Activity',
    durationLabel: 'Evening',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-other-sadaqah',
    title: 'Sadaqah or Act of Kindness',
    description: 'Give charity, assist someone in need, or speak an encouraging word.',
    islamicValue: 'Other Activity',
    durationLabel: 'Anytime',
    completedDates: [],
    isCustom: false,
  },
  {
    id: 'pl-other-winddown',
    title: 'Screen-Free Evening Wind-Down',
    description: 'Put devices aside 30 minutes before sleep, make wudu, and recite sleep adhkar.',
    islamicValue: 'Other Activity',
    durationLabel: '21:30 · Pre-Sleep',
    completedDates: [],
    isCustom: false,
  },
];

export const DEFAULT_SVG_CARD = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500">
  <g id="layer-backdrop" data-layer-name="Background Canvas">
    <rect width="800" height="500" rx="16" fill="#0B3B66" />
  </g>
  <g id="layer-geometry" data-layer-name="Islamic Geometric Star">
    <g stroke="#22D3EE" stroke-opacity="0.24" fill="none" stroke-width="1.2">
      <polygon points="400,70 436,154 520,190 436,226 400,310 364,226 280,190 364,154" />
      <rect x="315" y="105" width="170" height="170" />
      <rect x="315" y="105" width="170" height="170" transform="rotate(45 400 190)" />
      <circle cx="400" cy="190" r="145" stroke-dasharray="4 6" />
    </g>
  </g>
  <g id="layer-arch" data-layer-name="Architectural Mihrab Frame">
    <path d="M 56 468 L 56 170 Q 56 54 400 32 Q 744 54 744 170 L 744 468 Z" fill="none" stroke="#38BDF8" stroke-width="1.8" stroke-opacity="0.8" />
    <path d="M 72 454 L 72 178 Q 72 72 400 50 Q 728 72 728 178 L 728 454 Z" fill="none" stroke="#22D3EE" stroke-width="0.9" stroke-opacity="0.45" />
  </g>
  <g id="layer-seal" data-layer-name="Cyan Emblem Seal">
    <circle cx="400" cy="96" r="22" fill="#0891B2" stroke="#38BDF8" stroke-width="1.5" />
    <path d="M 405 85 A 11 11 0 1 0 405 107 A 8.5 8.5 0 1 1 405 85 Z" fill="#FFFFFF" />
  </g>
  <g id="layer-typography" data-layer-name="Reminder Typography">
    <text id="svg-headline" x="400" y="212" text-anchor="middle" fill="#FFFFFF" font-family="Cormorant Garamond, Georgia, serif" font-size="38" font-weight="600">Technology with Purpose</text>
    <text id="svg-subtitle" x="400" y="268" text-anchor="middle" fill="#E0F2FE" font-family="Plus Jakarta Sans, sans-serif" font-size="18" font-weight="400">
      <tspan x="400" dy="0">Guard your heart, your eyes, and your hours</tspan>
      <tspan x="400" dy="28">in every digital space you enter.</tspan>
    </text>
    <text id="svg-reference" x="400" y="390" text-anchor="middle" fill="#38BDF8" font-family="Plus Jakarta Sans, sans-serif" font-size="14" font-weight="600" letter-spacing="1.5">SURAH AL-ASR · 103:1–3</text>
  </g>
</svg>`;
