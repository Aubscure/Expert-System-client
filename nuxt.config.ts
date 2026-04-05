// nuxt.config.ts
export default defineNuxtConfig({
  future: { compatibilityVersion: 4 },
  compatibilityDate: '2025-01-01',

  ssr: true,

  devtools: {
    enabled: process.env.NODE_ENV === 'development', // ← process.env, not import.meta.env
  },

  runtimeConfig: {
    laravelApiUrl: process.env.LARAVEL_API_URL ?? '',
    sessionSecret: process.env.SESSION_SECRET  ?? '',
    public: {
      appName:       'MindCheck',
      appDisclaimer: 'This tool is not a substitute for professional mental health evaluation.',
    },
  },

  modules: [
    '@nuxt/content',
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt',
    '@vueuse/nuxt',
  ],

  pinia: {
    storesDirs: ['./app/stores/**'], // ← must include app/
  },

  css: ['./app/assets/css/main.css'], // ← relative path, no leading slash

  routeRules: {
    '/':         { ssr: true },
    '/quiz/**':  { ssr: true },
    '/login':    { ssr: false },
    '/register': { ssr: false },
    '/admin/**': { ssr: false },
    '/expert/**':{ ssr: false },
  },

  nitro: {
    routeRules: {
      '/**': {
        headers: process.env.NODE_ENV === 'production'
          ? {
              'X-Content-Type-Options': 'nosniff',
              'X-Frame-Options':        'DENY',
              'Referrer-Policy':        'strict-origin-when-cross-origin',
              'Content-Security-Policy': [
                "default-src 'self'",
                "script-src 'self'",
                "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
                "font-src 'self' https://fonts.gstatic.com",
                "connect-src 'self'",
                "img-src 'self' data:",
                "frame-ancestors 'none'",
              ].join('; '),
            }
          : { 'X-Frame-Options': 'DENY' },
      },
    },
  },

    components: [
    { path: '~/components/ui',     prefix: '' },
    { path: '~/components/quiz',   prefix: '' },
    { path: '~/components/expert', prefix: '' },
    { path: '~/components/admin',  prefix: '' },
    { path: '~/components/layout', prefix: '' },
  ],

  app: {
    head: {
      title: 'MindCheck',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'description', content: 'A self-assessment tool for educational purposes only.' },
        { name: 'robots',      content: 'index, follow' },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        {
          rel:  'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap',
        },
      ],
    },
  },
})