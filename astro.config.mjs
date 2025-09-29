import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';
import compress from 'astro-compress';
import critters from 'astro-critters';

export default defineConfig({
  site: 'https://notary911.com',
  output: 'static',
  integrations: [
    tailwind(),
    sitemap({
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date(),
      filter: (page) => {
        const urlString = typeof page === 'string' ? page : (page && page.url ? page.url : '');
        return !(
          urlString.includes('/thank-you') ||
          urlString.includes('/booking-confirmation') ||
          urlString.includes('/test-emailjs')
        );
      },
      customPages: [
        'https://notary911.com/services/mobile-notary/manhattan',
        'https://notary911.com/services/mobile-notary/brooklyn',
        'https://notary911.com/services/mobile-notary/queens',
        'https://notary911.com/services/mobile-notary/bronx',
        'https://notary911.com/services/mobile-notary/staten-island',
        'https://notary911.com/services/mobile-notary/miami'
      ]
    }),
    compress({
      CSS: true,
      HTML: {
        removeAttributeQuotes: false,
        collapseWhitespace: true,
        removeComments: true
      },
      Image: false,
      JavaScript: true,
      SVG: true,
    }),
    critters({
      preload: 'swap',
      inlineFonts: true,
      compress: true,
      mergeStylesheets: true,
      pruneSource: true
    })
  ],
  build: {
    inlineStylesheets: 'always'
  },
  vite: {
    build: {
      cssCodeSplit: false
    },
    css: {
      devSourcemap: false
    }
  }
});
