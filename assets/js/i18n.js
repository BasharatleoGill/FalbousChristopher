/**
 * Simple I18n (Internationalization) Library
 * Handles language switching and translations
 */

const translations = {
    en: {
        nav: {
            home: "Home",
            about: "About",
            committees: "Committees",
            initiatives: "Initiatives",
            news: "News",
            events: "Events",
            gallery: "Gallery",
            contact: "Contact"
        },
        home: {
            memberTitle: "Member of the Provincial Assembly",
            name: "Falbous Christopher",
            tagline: "Serving the People of Punjab",
            description: "Chairperson, Parliamentary Committee for Human Rights & Minority Affairs. Committed to legislative transparency, minority rights, and improved access to healthcare and education.",
            readBio: "Read Bio",
            getInTouch: "Get in Touch"
        },
        footer: {
            resources: "Resources"
        }
    },
    ur: {
        nav: {
            home: "گھر",
            about: "ہمارے بارے میں",
            committees: "کمیٹیاں",
            initiatives: "اقدامات",
            news: "خبریں",
            events: "تقریبات",
            gallery: "تصاویر",
            contact: "رابطہ کریں"
        },
        home: {
            memberTitle: "رکن صوبائی اسمبلی پنجاب",
            name: "فالبوس کرسٹوفر",
            tagline: "پنجاب کے عوام کی خدمت",
            description: "چیئرپرسن، پارلیمانی کمیٹی برائے انسانی حقوق اور اقلیتی امور۔ قانون سازی کی شفافیت، اقلیتی حقوق، اور صحت اور تعلیم تک بہتر رسائی کے لیے پرعزم۔",
            readBio: "تعارف پڑھیں",
            getInTouch: "رابطہ کریں"
        },
        footer: {
            resources: "وسائل"
        }
    }
};

class I18nManager {
    constructor() {
        this.currentLang = localStorage.getItem('lang') || 'en';
        this.init();
    }

    init() {
        this.updateLanguage(this.currentLang);
        this.setupListeners();
    }

    setupListeners() {
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const lang = e.target.dataset.lang;
                this.updateLanguage(lang);
            });
        });
    }

    updateLanguage(lang) {
        this.currentLang = lang;
        localStorage.setItem('lang', lang);

        // Update Text Content
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.dataset.i18n;
            const value = this.getNestedValue(translations[lang], key);
            if (value) el.textContent = value;
        });

        // Handle RTL/LTR
        if (lang === 'ur') {
            document.documentElement.setAttribute('dir', 'rtl');
            document.documentElement.lang = 'ur';
            document.body.classList.add('font-urdu');
            document.body.classList.remove('font-sans');
        } else {
            document.documentElement.setAttribute('dir', 'ltr');
            document.documentElement.lang = 'en';
            document.body.classList.add('font-sans');
            document.body.classList.remove('font-urdu');
        }

        // Update active button state
        document.querySelectorAll('.lang-btn').forEach(btn => {
            if (btn.dataset.lang === lang) {
                btn.classList.add('font-bold', 'underline');
            } else {
                btn.classList.remove('font-bold', 'underline');
            }
        });
    }

    getNestedValue(obj, key) {
        return key.split('.').reduce((o, i) => (o ? o[i] : null), obj);
    }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    window.i18n = new I18nManager();
});
