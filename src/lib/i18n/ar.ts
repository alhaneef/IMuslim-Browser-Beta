/**
 * Arabic catalog. Must provide every key defined in en.ts (enforced by the
 * catalog parity test).
 */
import type { TranslationKey } from './en';

export const ar: Record<TranslationKey, string> = {
  'app.name': 'متصفح أي‌مسلم',
  'app.tagline': 'تصفحٌ ببصرةِ الآخرة',

  'nav.dashboard': 'لوحة اليوم',
  'nav.quran': 'القرآن الكريم',
  'nav.hadith': 'الحديث الشريف',
  'nav.adhkar': 'الأذكار',
  'nav.salah': 'مواقيت الصلاة',
  'nav.khatm': 'ختمة القرآن',
  'nav.projects': 'المشاريع',
  'nav.notes': 'الملاحظات',
  'nav.search': 'البحث',
  'nav.settings': 'الإعدادات',

  'dashboard.title': 'لوحة اليوم',
  'dashboard.today': 'اليوم',
  'dashboard.launcher': 'التطبيقات',
  'dashboard.welcome': 'مكانٌ هادئٌ ليومك. تظهر التطبيقات هنا كلما وصلت في هذه النسخة التجريبية.',
  'dashboard.nextPrayer': 'الصلاة القادمة',
  'dashboard.verseOfMoment': 'آية للحظة',
  'dashboard.hadithOfMoment': 'حديث للحظة',
  'dashboard.dhikrOfMoment': 'ذكر للحظة',
  'dashboard.refresh': 'أظهر غيره',
  'dashboard.locationNote': 'تُحسب المواقيت لمكة المكرمة حتى يُحدَّد الموقع في الإعدادات.',
  'dashboard.loading': 'جارٍ التحميل…',
  'dashboard.loadError': 'تعذّر تحميل البيانات: فشل التحقق من سلامتها أو الملف مفقود.',

  'prayer.fajr': 'الفجر',
  'prayer.sunrise': 'الشروق',
  'prayer.dhuhr': 'الظهر',
  'prayer.asr': 'العصر',
  'prayer.maghrib': 'المغرب',
  'prayer.isha': 'العشاء',

  'quran.surahList': 'السور',
  'quran.translation': 'الترجمة',
  'quran.bookmark': 'علِّم هذه الآية',
  'quran.bookmarked': 'مُعلَّمة',
  'quran.bookmarks': 'العلامات المرجعية',
  'quran.lastRead': 'متابعة القراءة',
  'quran.continueAt': 'استئناف عند',
  'quran.juz': 'الجزء',
  'quran.page': 'الصفحة',
  'quran.meccan': 'مكية',
  'quran.medinan': 'مدنية',
  'quran.ayahs': 'آية',
  'quran.backToList': 'كل السور',

  'hadith.search': 'ابحث في نص الأحاديث',
  'hadith.collection': 'المجموعة',
  'hadith.grades': 'التخريج',
  'hadith.loadMore': 'أظهر المزيد',

  'settings.title': 'الإعدادات',
  'settings.appearance': 'المظهر',
  'settings.theme': 'الوضع',
  'settings.theme.light': 'فاتح',
  'settings.theme.dark': 'داكن',
  'settings.theme.system': 'حسب النظام',
  'settings.language': 'اللغة',
  'settings.language.english': 'الإنجليزية',
  'settings.language.arabic': 'العربية',
  'settings.about': 'حول التطبيق',
  'settings.about.version': 'الإصدار',
  'settings.about.description':
    'متصفح خفيف مبني للمسلمين، فيه القرآن الكريم والحديث الشريف والأذكار ومواقيت الصلاة وختمة القرآن وأدوات الإنتاجية.',
  'settings.about.protocol': 'بروتوكول العمل الأساسي',

  'date.hijri': 'هجري',
  'date.gregorian': 'ميلادي'
};
