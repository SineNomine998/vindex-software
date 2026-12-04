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
      nl: 'Vindex Software is een Nederlandse softwarestudio die mobiele apps (iOS & Android, Flutter), websites, webshops, beheersystemen en AI-automatisering op maat ontwerpt en bouwt voor lokale en groeiende bedrijven. Elk project heeft een vaste prijs die vooraf wordt afgesproken, klanten hebben direct contact met de ontwikkelaars en klanten bezitten 100% van de code.'
    },
    slogan: {
      en: 'Software that fits your business — not the other way around.',
      nl: 'Software die past bij jouw bedrijf — niet andersom.'
    },
    ogAlt: {
      en: 'Vindex Software — custom software for growing businesses',
      nl: 'Vindex Software — software op maat voor groeiende bedrijven'
    },
    knowsAbout: [
      'Custom software development', 'Mobile app development', 'Flutter', 'iOS app development',
      'Android app development', 'Web development', 'Webshop development', 'E-commerce',
      'Business management software', 'Booking systems', 'Business process automation',
      'Artificial intelligence', 'Machine learning', 'Data dashboards', 'Local SEO'
    ],
    team: [
      { name: 'Yusuf', role: { en: 'Software Engineer', nl: 'Software-engineer' } },
      { name: 'Oktay', role: { en: 'Data Scientist & AI Engineer', nl: 'Data scientist & AI-engineer' } },
      { name: 'Enes', role: { en: 'Full-stack Software Engineer', nl: 'Full-stack software-engineer' } }
    ]
  },

  /* Every page: src file (under src/pages), English route, Dutch route. */
  pages: [
    { id: 'home', src: 'index.html', en: '/', nl: '/nl/', priority: 1.0,
      name: { en: 'Vindex Software', nl: 'Vindex Software' } },

    { id: 'app', src: 'services/mobile-app-development.html', priority: 0.9,
      en: '/services/mobile-app-development/', nl: '/nl/diensten/app-laten-maken/',
      name: { en: 'Mobile app development', nl: 'App laten maken' },
      service: { type: { en: 'Mobile app development', nl: 'App-ontwikkeling' } } },

    { id: 'web', src: 'services/website-webshop-development.html', priority: 0.9,
      en: '/services/website-webshop-development/', nl: '/nl/diensten/website-webshop-laten-maken/',
      name: { en: 'Website & webshop development', nl: 'Website of webshop laten maken' },
      service: { type: { en: 'Web development', nl: 'Webontwikkeling' } } },

    { id: 'software', src: 'services/custom-software-development.html', priority: 0.9,
      en: '/services/custom-software-development/', nl: '/nl/diensten/maatwerk-software/',
      name: { en: 'Custom business software', nl: 'Maatwerk software' },
      service: { type: { en: 'Custom software development', nl: 'Maatwerk softwareontwikkeling' } } },

    { id: 'ai', src: 'services/ai-automation.html', priority: 0.9,
      en: '/services/ai-automation/', nl: '/nl/diensten/ai-automatisering/',
      name: { en: 'AI & process automation', nl: 'AI & procesautomatisering' },
      service: { type: { en: 'AI and business process automation', nl: 'AI en procesautomatisering' } } },

    { id: 'privacy', src: 'privacy.html', priority: 0.2,
      en: '/privacy/', nl: '/nl/privacy/',
      name: { en: 'Privacy statement', nl: 'Privacyverklaring' } },

    { id: '404', src: '404.html', en: '/404.html', nl: '/nl/404.html', noindex: true,
      name: { en: 'Page not found', nl: 'Pagina niet gevonden' } }
  ]
};
