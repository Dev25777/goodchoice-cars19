/**
 * i18n scaffold — English, Kannada, Hindi.
 * UI chrome (navigation, primary actions) is translated; page content is
 * English for Phase 1. Kannada and Hindi strings must be reviewed by a native
 * speaker before launch (see docs/LAUNCH-CHECKLIST.md).
 */
export const LOCALES = ["en", "kn", "hi"] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", kn: "ಕನ್ನಡ", hi: "हिन्दी" };

const en = {
  "nav.home": "Home",
  "nav.buy": "Buy Cars",
  "nav.sell": "Sell Your Car",
  "nav.exchange": "Exchange",
  "nav.finance": "Finance",
  "nav.about": "About Us",
  "nav.contact": "Contact",
  "cta.whatsapp": "WhatsApp",
  "cta.explore": "Explore Our Cars",
  "cta.sell": "Sell Your Car",
  "cta.call": "Call",
  "cta.viewDetails": "View details",
  "cta.enquire": "Enquire",
  "menu.open": "Open menu",
  "menu.close": "Close menu",
} as const;
export type DictKey = keyof typeof en;

const kn: Record<DictKey, string> = {
  "nav.home": "ಮುಖಪುಟ",
  "nav.buy": "ಕಾರು ಖರೀದಿ",
  "nav.sell": "ನಿಮ್ಮ ಕಾರು ಮಾರಾಟ",
  "nav.exchange": "ವಿನಿಮಯ",
  "nav.finance": "ಹಣಕಾಸು",
  "nav.about": "ನಮ್ಮ ಬಗ್ಗೆ",
  "nav.contact": "ಸಂಪರ್ಕಿಸಿ",
  "cta.whatsapp": "ವಾಟ್ಸ್ಆ್ಯಪ್",
  "cta.explore": "ನಮ್ಮ ಕಾರುಗಳನ್ನು ನೋಡಿ",
  "cta.sell": "ನಿಮ್ಮ ಕಾರು ಮಾರಾಟ ಮಾಡಿ",
  "cta.call": "ಕರೆ ಮಾಡಿ",
  "cta.viewDetails": "ವಿವರಗಳನ್ನು ನೋಡಿ",
  "cta.enquire": "ವಿಚಾರಿಸಿ",
  "menu.open": "ಮೆನು ತೆರೆಯಿರಿ",
  "menu.close": "ಮೆನು ಮುಚ್ಚಿ",
};

const hi: Record<DictKey, string> = {
  "nav.home": "होम",
  "nav.buy": "कार खरीदें",
  "nav.sell": "अपनी कार बेचें",
  "nav.exchange": "एक्सचेंज",
  "nav.finance": "फाइनेंस",
  "nav.about": "हमारे बारे में",
  "nav.contact": "संपर्क करें",
  "cta.whatsapp": "व्हाट्सऐप",
  "cta.explore": "हमारी कारें देखें",
  "cta.sell": "अपनी कार बेचें",
  "cta.call": "कॉल करें",
  "cta.viewDetails": "विवरण देखें",
  "cta.enquire": "पूछताछ करें",
  "menu.open": "मेनू खोलें",
  "menu.close": "मेनू बंद करें",
};

export const DICTIONARIES: Record<Locale, Record<DictKey, string>> = { en, kn, hi };
