import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enGB from './translations/en-GB.json';
import enUS from './translations/en-US.json';
import es from './translations/es.json';
import fr from './translations/fr.json';
import he from './translations/he.json';
import ru from './translations/ru.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      'en-GB': { translation: enGB },
      'en-US': { translation: enUS },
      es: { translation: es },
      fr: { translation: fr },
      he: { translation: he },
      ru: { translation: ru },
    },
    lng: 'en-US', // שפת ברירת מחדל
    fallbackLng: 'en-US',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
