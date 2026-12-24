import { defineConfig } from 'vitepress'

// Pages under src/_fetched/.
// Match on the *original* file path: env.relativePath is the rewritten path
// (the `rewrites` below strip `_fetched/`), so it can't be used here.
// env.realPath is set when building pages, env.path when building the search index.
const isFetched = (env: { realPath?: string; path?: string } | undefined): boolean =>
  /[\\/]src[\\/]_fetched[\\/]/.test(env?.realPath ?? env?.path ?? '')

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: 'de-CH',
  title: "Dokumentation dse-as",
  description: "Dokumentation der Digitalen Edition Annemarie Schwarzenbach",
  srcDir: 'src',
  rewrites: {
    '_fetched/:slug*': ':slug*'
  },
  outDir: 'docs/.vitepress/dist',
  srcExclude: ['**/README.md'],
  cleanUrls: true,
  ignoreDeadLinks: true,
  // base: '/docs/',

  lastUpdated: true,

  sitemap: {
    hostname: 'https://docs.annemarie-schwarzenbach.ch'
  },

  // Defence-in-depth security headers.
  head: [
    ['meta', {
      'http-equiv': 'Content-Security-Policy',
      content: [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: https:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'"
      ].join('; ')
    }],
    ['meta', { name: 'referrer', content: 'strict-origin-when-cross-origin' }],

    // Favicon, brand colour and social-share defaults. Per-page og:title /
    // og:url / description are added in transformPageData below.
    ['link', { rel: 'icon', type: 'image/webp', href: '/vitepress-logo-large.webp' }],
    ['meta', { name: 'theme-color', content: '#0f766e' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Dokumentation dse-as' }],
    ['meta', { property: 'og:image', content: 'https://docs.annemarie-schwarzenbach.ch/vitepress-logo-large.webp' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
  ],

  // Per-page Open Graph / description tags for better sharing and SEO.
  transformPageData(pageData) {
    const title = pageData.frontmatter.title || pageData.title || 'Dokumentation dse-as'
    const description =
      pageData.frontmatter.description ||
      pageData.description ||
      'Dokumentation der Digitalen Edition Annemarie Schwarzenbach'
    const url = `https://docs.annemarie-schwarzenbach.ch/${pageData.relativePath}`
      .replace(/index\.md$/, '')
      .replace(/\.md$/, '')
    pageData.frontmatter.head ??= []
    pageData.frontmatter.head.push(
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { name: 'description', content: description }]
    )
  },

  markdown: {
    image: {
      lazyLoad: true
    },
    config(md) {
      // 1. Escape raw HTML instead of rendering it.
      for (const rule of ['html_block', 'html_inline'] as const) {
        const base = md.renderer.rules[rule]!
        md.renderer.rules[rule] = (tokens, idx, options, env, self) => {
          if (!isFetched(env)) return base(tokens, idx, options, env, self)
          const content = tokens[idx].content
          // VitePress' heading anchors emit this as html_inline. A `&#8203;` typed
          // in a pad is parsed as an entity (text token), never as html_inline.
          if (content === '&#8203;') return content
          const escaped = md.utils.escapeHtml(content)
          return rule === 'html_block' ? `<p>${escaped}</p>\n` : escaped
        }
      }
      // 2. Wrap the page in v-pre so Vue compiles it as static markup.
      const render = md.renderer.render.bind(md.renderer)
      md.renderer.render = (tokens, options, env) => {
        const html = render(tokens, options, env)
        return isFetched(env) ? `<div v-pre>${html}</div>` : html
      }
    }
  },

  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Inhalt', link: '/editionsmodell' }
    ],

    sidebar: [
      {
        text: "Inhalt",
        items: [
          { text: "Editionsmodell", link: "/editionsmodell" },
          { text: "Interface-Modell", link: "/interface-model-dseas" },
          { text: "Registermodell", link: "/register-model-dseas" },
          { text: "Transkribus-Dokumentation", link: "/transkribus-dokumentation" },
          { text: "Oxygen-Dokumentation", link: "/oxygen-docu" }
        ]
      }
    ],

    editLink: {
      pattern: 'https://github.com/dse-as/docs/edit/main/src/:path',
      text: 'Änderungen für diese Seite vorschlagen',
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/dse-as' },
      { icon: 'discord', link: 'https://discord.com/channels/1282268879128625186' },
    ],

    footer: {
      message: "Inhalt unter <a style='text-decoration:underline;' href='https://github.com/dse-as/docs/blob/main/LICENSE-CONTENT'>CC BY 4.0</a>, Code unter <a style='text-decoration:underline;' href='https://github.com/dse-as/docs/blob/main/LICENSE'>MIT Lizenz</a>.",
      copyright: `Copyright 2024-${new Date().getUTCFullYear()} DSL`
    },

    docFooter: {
      prev: 'Vorherige Seite',
      next: 'Nächste Seite'
    },

    outline: {
      // Most pages put their structure in ### (## holds only a few chapters).
      // #### would make long pages' outlines unwieldy; set `outline: [2, 4]` in a
      // page's frontmatter where level 4 matters.
      level: [2, 3],
      label: 'Auf dieser Seite'
    },

    lastUpdated: {
      text: 'Aktualisiert am',
      formatOptions: {
        dateStyle: 'full',
        timeStyle: 'medium'
      }
    },

    langMenuLabel: 'Sprache wechseln',
    returnToTopLabel: 'Nach oben',
    sidebarMenuLabel: 'Menu',
    darkModeSwitchLabel: 'Dunkler Hintergrund',
    lightModeSwitchTitle: 'Zu hellem Hintergrund wechseln',
    darkModeSwitchTitle: 'Zu dunklem Hintergrund wechseln',

    search: {
      provider: "local",
      options: {
        miniSearch: {
          options: {
            // German-friendly terms, used for the index and for queries. Each word is
            // indexed lowercased as written, plus variants without diacritics
            // ("über" → "uber", "é" → "e", "ß" → "ss") and with ae/oe/ue, so
            // "uber", "ueber" and "über" all find "über", and "strasse" finds "Straße".
            // Keeping the original form also keeps the result highlighting for
            // queries typed with umlauts.
            // Must be self-contained: VitePress emits it as code into the client
            // bundle (no `new Function`, so the CSP needs no 'unsafe-eval').
            processTerm: (term: string) => {
              const lower = term.toLowerCase()
              const folded = lower.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss')
              const spelled = lower.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
              return [...new Set([lower, folded, spelled])]
            }
          }
          // searchOptions: VitePress defaults (prefix, fuzzy 0.2, title boost) are fine.
        },
        translations: {
          button: {
            buttonText: 'Suchen',
            buttonAriaLabel: 'Suchen'
          },
          modal: {
            displayDetails: 'Detailansicht anzeigen',
            resetButtonTitle: 'Suche zurücksetzen',
            backButtonTitle: 'Suche schließen',
            noResultsText: 'Keine Ergebnisse für',
            footer: {
              selectText: 'auswählen',
              selectKeyAriaLabel: 'Eingabetaste',
              navigateText: 'navigieren',
              navigateUpKeyAriaLabel: 'Pfeil nach oben',
              navigateDownKeyAriaLabel: 'Pfeil nach unten',
              closeText: 'schließen',
              closeKeyAriaLabel: 'Escape'
            }
          }
        }
      }
    } 
  }
})
