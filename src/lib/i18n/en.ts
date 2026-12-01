/**
 * English catalog. Keys defined here are the single source of truth for the
 * translation key union; every other locale must provide every key.
 */
export const en = {
  'app.name': 'IMuslim Browser',
  'app.tagline': 'Akhirah-focused browsing',

  'nav.dashboard': 'Dashboard',
  'nav.quran': "Qur'an",
  'nav.hadith': 'Hadith',
  'nav.adhkar': 'Adhkar',
  'nav.salah': 'Salah',
  'nav.khatm': 'Khatm',
  'nav.projects': 'Projects',
  'nav.notes': 'Notes',
  'nav.search': 'Search',
  'nav.settings': 'Settings',

  'dashboard.title': 'Dashboard',
  'dashboard.today': 'Today',
  'dashboard.launcher': 'Applications',
  'dashboard.welcome':
    'A calm place for your day. Applications appear here as they are delivered in this beta.',
  'dashboard.nextPrayer': 'Next prayer',
  'dashboard.verseOfMoment': 'A verse for this moment',
  'dashboard.hadithOfMoment': 'A hadith for this moment',
  'dashboard.dhikrOfMoment': 'A dhikr for this moment',
  'dashboard.refresh': 'Show another',
  'dashboard.locationNote': 'Times are computed for Makkah until a location is set in Settings.',
  'dashboard.loading': 'Loading…',
  'dashboard.loadError': 'The dataset could not be loaded: its integrity check failed or the file is missing.',

  'prayer.fajr': 'Fajr',
  'prayer.sunrise': 'Sunrise',
  'prayer.dhuhr': 'Dhuhr',
  'prayer.asr': 'Asr',
  'prayer.maghrib': 'Maghrib',
  'prayer.isha': 'Isha',

  'quran.surahList': 'Surahs',
  'quran.translation': 'Translation',
  'quran.bookmark': 'Bookmark this ayah',
  'quran.bookmarked': 'Bookmarked',
  'quran.bookmarks': 'Bookmarks',
  'quran.lastRead': 'Continue reading',
  'quran.continueAt': 'Resume at',
  'quran.juz': 'Juz',
  'quran.page': 'Page',
  'quran.meccan': 'Meccan',
  'quran.medinan': 'Medinan',
  'quran.ayahs': 'ayahs',
  'quran.backToList': 'All surahs',

  'hadith.search': 'Search hadith text',
  'hadith.collection': 'Collection',
  'hadith.grades': 'Grading',
  'hadith.loadMore': 'Show more',

  'settings.title': 'Settings',
  'settings.appearance': 'Appearance',
  'settings.theme': 'Theme',
  'settings.theme.light': 'Light',
  'settings.theme.dark': 'Dark',
  'settings.theme.system': 'System',
  'settings.language': 'Language',
  'settings.language.english': 'English',
  'settings.language.arabic': 'Arabic',
  'settings.about': 'About',
  'settings.about.version': 'Version',
  'settings.about.description':
    'A lightweight browser built for Muslims, with the Qur’an, Hadith, Adhkar, Salah times, Khatm planning, and productivity tools built in.',
  'settings.about.protocol': 'Core Working Protocol',

  'date.hijri': 'Hijri',
  'date.gregorian': 'Gregorian'
} as const;

export type TranslationKey = keyof typeof en;
