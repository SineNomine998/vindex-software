/* Site-wide facts used by scripts/build.mjs for URLs, hreflang and structured data.
   Fill in the optional fields (address, telephone, kvk, vatID, foundingDate) when you're
   happy to publish them — they strengthen local SEO and AI-assistant answers. */

export default {
  siteUrl: 'https://vindexsoft.com',

  /* Search-engine ownership checks. Only needed if you verify with an HTML tag
     (a DNS record in Cloudflare is the simpler route, see README). Paste just the
     content="…" value each tool gives you, then run `npm run build`. */
  verification: {
    google: null,   // Google Search Console → "HTML tag" → content value
    bing: null      // Bing Webmaster Tools → "Meta tag" (msvalidate.01) → content value
  },

  org: {
    name: 'Vindex Software',
    alternateName: 'Vindex',
    email: 'info@vindexsoft.com',
    telephone: null,      // e.g. '+31 6 34578138'
    address: null,        // e.g. { streetAddress: '…', postalCode: '…', addressLocality: 'Amsterdam', addressCountry: 'NL' }
    kvk: null,            // Chamber of Commerce number, e.g. '12345678'
    vatID: null,          // e.g. 'NL000000000B01'
    foundingDate: null,   // e.g. '2025'
    sameAs: ['https://www.linkedin.com/company/vindex-software'],
    description: {
      en: 'Vindex Software is a Netherlands-based custom software studio that designs and builds mobile apps (iOS & Android, Flutter), websites, webshops, management systems and AI-powered automation for local and growing businesses. Every project has a fixed price agreed up front, clients talk directly to the developers, and clients own 100% of the code.',
      nl: 'Vindex Software is een Nederlandse softwarestudio die mobiele apps (iOS & Android, Flutter), websites, webshops, beheersystemen en AI-automatisering op maat ontwerpt en bouwt voor lokale en groeiende bedrijven. Elk project heeft een vaste prijs die vooraf wordt afgesproken, klanten hebben direct contact met de ontwikkelaars en klanten bezitten 100% van de code.',
      de: 'Vindex Software ist ein Softwarestudio aus den Niederlanden, das mobile Apps (iOS & Android, Flutter), Websites, Webshops, Verwaltungssysteme und KI-Automatisierung nach Maß für lokale und wachsende Unternehmen entwickelt. Jedes Projekt hat einen vorab vereinbarten Festpreis, Kunden sprechen direkt mit den Entwicklern und besitzen 100 % des Codes.',
      tr: 'Vindex Software, yerel ve büyüyen işletmeler için mobil uygulamalar (iOS & Android, Flutter), web siteleri, e-ticaret siteleri, yönetim sistemleri ve yapay zekâ destekli otomasyon tasarlayıp geliştiren Hollanda merkezli bir yazılım stüdyosudur. Her projenin fiyatı baştan sabitlenir, müşteriler doğrudan geliştiricilerle konuşur ve kodun %100 sahibi olur.'
    },
    slogan: {
      en: 'Websites, apps and software, built by people you can call.',
      nl: 'Websites, apps en software, gebouwd door mensen die je gewoon kunt bellen.',
      de: 'Websites, Apps und Software, gebaut von Menschen, die Sie einfach anrufen können.',
      tr: 'Web siteleri, uygulamalar ve yazılımlar; bir telefonla ulaşabileceğiniz insanlardan.'
    },
    ogAlt: {
      en: 'Vindex Software: custom software for growing businesses',
      nl: 'Vindex Software: software op maat voor groeiende bedrijven',
      de: 'Vindex Software: Software nach Maß für wachsende Unternehmen',
      tr: 'Vindex Software: büyüyen işletmeler için özel yazılım'
    },
    knowsAbout: [
      'Custom software development', 'Mobile app development', 'Flutter', 'iOS app development',
      'Android app development', 'Web development', 'Webshop development', 'E-commerce',
      'Business management software', 'Booking systems', 'Business process automation',
      'Artificial intelligence', 'Machine learning', 'Data dashboards', 'Local SEO'
    ],
    team: [
      { name: 'Yusuf', role: { en: 'Software Engineer', nl: 'Software-engineer', de: 'Softwareentwickler', tr: 'Yazılım Mühendisi' } },
      { name: 'Oktay', role: { en: 'Data Scientist & AI Engineer', nl: 'Data scientist & AI-engineer', de: 'Data Scientist & KI-Entwickler', tr: 'Veri Bilimci & Yapay Zekâ Mühendisi' } },
      { name: 'Enes', role: { en: 'Full-stack Software Engineer', nl: 'Full-stack software-engineer', de: 'Full-Stack-Softwareentwickler', tr: 'Full-stack Yazılım Mühendisi' } }
    ]
  },

  /* Languages. English is the source (src/pages); the others come from src/i18n/<code>.mjs. */
  langs: [
    { code: 'en', label: 'English', locale: 'en_US', home: '/' },
    { code: 'nl', label: 'Nederlands', locale: 'nl_NL', home: '/nl/' },
    { code: 'de', label: 'Deutsch', locale: 'de_DE', home: '/de/' },
    { code: 'tr', label: 'Türkçe', locale: 'tr_TR', home: '/tr/' }
  ],

  /* Words the build itself writes (breadcrumbs, structured data). */
  words: {
    services: { en: 'Services', nl: 'Diensten', de: 'Leistungen', tr: 'Hizmetler' },
    work: { en: 'Selected projects', nl: 'Geselecteerde projecten', de: 'Ausgewählte Projekte', tr: 'Seçilmiş projeler' },
    audience: {
      en: 'Small and medium-sized, local and growing businesses',
      nl: 'Mkb, lokale en groeiende bedrijven',
      de: 'Kleine und mittlere, lokale und wachsende Unternehmen',
      tr: 'KOBİ\'ler, yerel ve büyüyen işletmeler'
    }
  },

  /* Every page: src file (under src/pages) and its route in each language. */
  pages: [
    { id: 'home', src: 'index.html', priority: 1.0,
      en: '/', nl: '/nl/', de: '/de/', tr: '/tr/',
      name: { en: 'Vindex Software', nl: 'Vindex Software', de: 'Vindex Software', tr: 'Vindex Software' } },

    { id: 'services', src: 'services.html', priority: 0.9,
      en: '/services/', nl: '/nl/diensten/', de: '/de/leistungen/', tr: '/tr/hizmetler/',
      name: { en: 'Services', nl: 'Diensten', de: 'Leistungen', tr: 'Hizmetler' } },

    { id: 'app', src: 'services/mobile-app-development.html', priority: 0.9, parent: 'services',
      en: '/services/mobile-app-development/', nl: '/nl/diensten/app-laten-maken/',
      de: '/de/leistungen/app-entwicklung/', tr: '/tr/hizmetler/mobil-uygulama/',
      name: { en: 'Mobile app development', nl: 'App laten maken', de: 'App-Entwicklung', tr: 'Mobil uygulama geliştirme' },
      service: { type: { en: 'Mobile app development', nl: 'App-ontwikkeling', de: 'App-Entwicklung', tr: 'Mobil uygulama geliştirme' } } },

    { id: 'web', src: 'services/website-webshop-development.html', priority: 0.9, parent: 'services',
      en: '/services/website-webshop-development/', nl: '/nl/diensten/website-webshop-laten-maken/',
      de: '/de/leistungen/website-webshop/', tr: '/tr/hizmetler/web-sitesi-e-ticaret/',
      name: { en: 'Website & webshop development', nl: 'Website of webshop laten maken', de: 'Website & Webshop erstellen lassen', tr: 'Web sitesi ve e-ticaret sitesi' },
      service: { type: { en: 'Web development', nl: 'Webontwikkeling', de: 'Webentwicklung', tr: 'Web geliştirme' } } },

    { id: 'software', src: 'services/custom-software-development.html', priority: 0.9, parent: 'services',
      en: '/services/custom-software-development/', nl: '/nl/diensten/maatwerk-software/',
      de: '/de/leistungen/individualsoftware/', tr: '/tr/hizmetler/ozel-yazilim/',
      name: { en: 'Custom business software', nl: 'Maatwerk software', de: 'Individualsoftware', tr: 'İşletmenize özel yazılım' },
      service: { type: { en: 'Custom software development', nl: 'Maatwerk softwareontwikkeling', de: 'Individuelle Softwareentwicklung', tr: 'Özel yazılım geliştirme' } } },

    { id: 'ai', src: 'services/ai-automation.html', priority: 0.9, parent: 'services',
      en: '/services/ai-automation/', nl: '/nl/diensten/ai-automatisering/',
      de: '/de/leistungen/ki-automatisierung/', tr: '/tr/hizmetler/yapay-zeka-otomasyon/',
      name: { en: 'AI & process automation', nl: 'AI & procesautomatisering', de: 'KI & Prozessautomatisierung', tr: 'Yapay zekâ ve süreç otomasyonu' },
      service: { type: { en: 'AI and business process automation', nl: 'AI en procesautomatisering', de: 'KI und Prozessautomatisierung', tr: 'Yapay zekâ ve iş süreci otomasyonu' } } },

    { id: 'work', src: 'work.html', priority: 0.8,
      en: '/work/', nl: '/nl/ons-werk/', de: '/de/referenzen/', tr: '/tr/projeler/',
      name: { en: 'Our work', nl: 'Ons werk', de: 'Referenzen', tr: 'Projelerimiz' } },

    { id: 'process', src: 'how-we-work.html', priority: 0.7,
      en: '/how-we-work/', nl: '/nl/werkwijze/', de: '/de/arbeitsweise/', tr: '/tr/calisma-seklimiz/',
      name: { en: 'How we work', nl: 'Werkwijze', de: 'Arbeitsweise', tr: 'Çalışma şeklimiz' } },

    { id: 'team', src: 'team.html', priority: 0.6,
      en: '/team/', nl: '/nl/team/', de: '/de/team/', tr: '/tr/ekip/',
      name: { en: 'Team', nl: 'Team', de: 'Team', tr: 'Ekip' } },

    { id: 'faq', src: 'faq.html', priority: 0.7,
      en: '/faq/', nl: '/nl/veelgestelde-vragen/', de: '/de/faq/', tr: '/tr/sss/',
      name: { en: 'FAQ', nl: 'Veelgestelde vragen', de: 'Häufige Fragen', tr: 'Sıkça sorulan sorular' } },

    { id: 'contact', src: 'contact.html', priority: 0.8,
      en: '/contact/', nl: '/nl/contact/', de: '/de/kontakt/', tr: '/tr/iletisim/',
      name: { en: 'Contact', nl: 'Contact', de: 'Kontakt', tr: 'İletişim' } },

    { id: 'privacy', src: 'privacy.html', priority: 0.2,
      en: '/privacy/', nl: '/nl/privacy/', de: '/de/datenschutz/', tr: '/tr/gizlilik/',
      name: { en: 'Privacy statement', nl: 'Privacyverklaring', de: 'Datenschutzerklärung', tr: 'Gizlilik bildirimi' } },

    { id: '404', src: '404.html', noindex: true,
      en: '/404.html', nl: '/nl/404.html', de: '/de/404.html', tr: '/tr/404.html',
      name: { en: 'Page not found', nl: 'Pagina niet gevonden', de: 'Seite nicht gefunden', tr: 'Sayfa bulunamadı' } }
  ]
};
