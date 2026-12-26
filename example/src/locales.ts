import 'react-native-paper-dates/translations/ar'
import 'react-native-paper-dates/translations/ca'
import 'react-native-paper-dates/translations/cs'
import 'react-native-paper-dates/translations/da'
import 'react-native-paper-dates/translations/de'
import 'react-native-paper-dates/translations/el'
import 'react-native-paper-dates/translations/enGB'
import 'react-native-paper-dates/translations/es'
import 'react-native-paper-dates/translations/fi'
import 'react-native-paper-dates/translations/fr'
import 'react-native-paper-dates/translations/he'
import 'react-native-paper-dates/translations/hi'
import 'react-native-paper-dates/translations/id'
import 'react-native-paper-dates/translations/it'
import 'react-native-paper-dates/translations/ja'
import 'react-native-paper-dates/translations/ko'
import 'react-native-paper-dates/translations/nl'
import 'react-native-paper-dates/translations/noNO'
import 'react-native-paper-dates/translations/pl'
import 'react-native-paper-dates/translations/pt'
import 'react-native-paper-dates/translations/ro'
import 'react-native-paper-dates/translations/ru'
import 'react-native-paper-dates/translations/sv'
import 'react-native-paper-dates/translations/th'
import 'react-native-paper-dates/translations/tr'
import 'react-native-paper-dates/translations/ukUA'
import 'react-native-paper-dates/translations/zh'
import 'react-native-paper-dates/translations/zhTW'

function localeByCode(code: string) {
  return localeCatalog.find((locale) => locale.code === code)
}

export const localeCatalog: LocaleOption[] = [
  {
    code: 'ar',
    english: 'Arabic',
    native: 'العربية',
  },
  {
    code: 'ca',
    english: 'Catalan',
    native: 'català',
  },
  {
    code: 'cs',
    english: 'Czech',
    native: 'čeština',
  },
  {
    code: 'da',
    english: 'Danish',
    native: 'dansk',
  },
  {
    code: 'de',
    english: 'German',
    native: 'Deutsch',
  },
  {
    code: 'el',
    english: 'Greek',
    native: 'Ελληνικά',
  },
  { code: 'en', english: 'English' },
  {
    code: 'en-GB',
    english: 'English (United Kingdom)',
  },
  {
    code: 'es',
    english: 'Spanish',
    native: 'español',
  },
  {
    code: 'fi',
    english: 'Finnish',
    native: 'suomi',
  },
  {
    code: 'fr',
    english: 'French',
    native: 'français',
  },
  {
    code: 'he',
    english: 'Hebrew',
    native: 'עברית',
  },
  {
    code: 'hi',
    english: 'Hindi',
    native: 'हिन्दी',
  },
  {
    code: 'id',
    english: 'Indonesian',
    native: 'Indonesia',
  },
  {
    code: 'it',
    english: 'Italian',
    native: 'italiano',
  },
  {
    code: 'ja',
    english: 'Japanese',
    native: '日本語',
  },
  {
    code: 'ko',
    english: 'Korean',
    native: '한국어',
  },
  {
    code: 'nl',
    english: 'Dutch',
    native: 'Nederlands',
  },
  {
    code: 'no-NO',
    english: 'Norwegian',
    native: 'norsk',
  },
  {
    code: 'pl',
    english: 'Polish',
    native: 'polski',
  },
  {
    code: 'pt',
    english: 'Portuguese',
    native: 'português',
  },
  {
    code: 'ro',
    english: 'Romanian',
    native: 'română',
  },
  {
    code: 'ru',
    english: 'Russian',
    native: 'русский',
  },
  {
    code: 'sv',
    english: 'Swedish',
    native: 'svenska',
  },
  {
    code: 'th',
    english: 'Thai',
    native: 'ไทย',
  },
  {
    code: 'tr',
    english: 'Turkish',
    native: 'Türkçe',
  },
  {
    code: 'uk-UA',
    english: 'Ukrainian',
    native: 'українська',
  },
  {
    code: 'zh',
    english: 'Chinese',
    native: '中文',
  },
  {
    code: 'zh-TW',
    english: 'Chinese (Taiwan)',
    native: '中文（台灣）',
  },
]

export function localeCompactLabel(code: string) {
  const locale = localeByCode(code)
  if (!locale) {
    return code
  }
  if (locale.native) {
    return `${code} \u00b7 \u2068${locale.native}\u2069`
  }
  return `${code} — ${locale.english}`
}

export function localeLabel(code: string) {
  const locale = localeByCode(code)
  if (!locale) {
    return code
  }
  if (
    locale.native &&
    locale.native.localeCompare(locale.english, undefined, {
      sensitivity: 'accent',
    }) !== 0
  ) {
    return `${code} — ${locale.english} \u00b7 \u2068${locale.native}\u2069`
  }
  return `${code} — ${locale.english}`
}

type LocaleOption = {
  code: string
  english: string
  native?: string
}
