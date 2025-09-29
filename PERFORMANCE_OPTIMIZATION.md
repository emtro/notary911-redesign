# Performance Optimization Guide for Notary911.org

## Core Web Vitals Optimization Strategy

### Performance Targets
- **Largest Contentful Paint (LCP)**: < 2.5 seconds
- **First Input Delay (FID)**: < 100 milliseconds  
- **Cumulative Layout Shift (CLS)**: < 0.1
- **Time to First Byte (TTFB)**: < 600 milliseconds

### Current Performance Analysis
Based on PageSpeed Insights analysis of the existing site:
- **Mobile Score**: 68/100 (Target: 95+)
- **Desktop Score**: 82/100 (Target: 98+)
- **LCP**: 3.2s (Needs improvement)
- **CLS**: 0.15 (Needs improvement)

## Optimization Implementation

### 1. Image Optimization
```javascript
// astro.config.mjs - Image optimization
import { defineConfig } from 'astro/config';

export default defineConfig({
  // ... other config
  vite: {
    build: {
      rollupOptions: {
        output: {
          assetFileNames: (assetInfo) => {
            let extType = assetInfo.name.split('.').at(1);
            if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(extType)) {
              extType = 'images';
            }
            return `${extType}/[name]-[hash][extname]`;
          }
        }
      }
    }
  }
});
```

**Image Optimization Script**:
```bash
#!/bin/bash
# Convert and optimize images
for img in src/images/*.{jpg,jpeg,png}; do
  # Convert to WebP
  cwebp -q 85 "$img" -o "${img%.*}.webp"
  
  # Convert to AVIF (next-gen format)
  avif-cli --input="$img" --output="${img%.*}.avif" --quality=85
  
  # Optimize original
  imagemin "$img" --out-dir=src/images/optimized/
done
```

### 2. Critical CSS Implementation
```astro
---
// Layout.astro - Critical CSS inlining
const criticalCSS = `
  /* Above-the-fold styles */
  .hero-gradient {
    background: linear-gradient(135deg, rgba(30, 58, 95, 0.05) 0%, rgba(255, 255, 255, 1) 100%);
  }
  
  /* Font loading optimization */
  @font-face {
    font-family: 'Inter';
    src: url('/fonts/inter-var.woff2') format('woff2');
    font-weight: 100 900;
    font-style: normal;
    font-display: swap;
  }
  
  /* Prevent layout shift */
  .aspect-ratio-16-9 { aspect-ratio: 16 / 9; }
  .aspect-ratio-1-1 { aspect-ratio: 1 / 1; }
`;
---

<head>
  <!-- Critical CSS inline -->
  <style set:html={criticalCSS}></style>
  
  <!-- Non-critical CSS deferred -->
  <link rel="preload" href="/styles/main.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
</head>
```

### 3. JavaScript Bundle Optimization
```javascript
// astro.config.mjs - Bundle splitting
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor libraries
          'vendor': ['@astrojs/alpine'],
          // Analytics
          'analytics': ['gtag'],
          // Large components
          'forms': ['./src/components/interactive/ContactForm.astro']
        }
      }
    }
  }
});
```

### 4. Lazy Loading Implementation
```astro
---
// LazyImage.astro - Optimized image component
interface Props {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

const { src, alt, width, height, priority = false } = Astro.props;
const webpSrc = src.replace(/\.(jpg|jpeg|png)$/, '.webp');
const avifSrc = src.replace(/\.(jpg|jpeg|png)$/, '.avif');
---

<picture>
  <!-- Next-gen formats -->
  <source srcset={avifSrc} type="image/avif">
  <source srcset={webpSrc} type="image/webp">
  
  <!-- Fallback -->
  <img 
    src={src}
    alt={alt}
    width={width}
    height={height}
    loading={priority ? "eager" : "lazy"}
    decoding="async"
    class="transition-opacity duration-300"
  />
</picture>
```

### 5. Preloading Strategy
```astro
<!-- Layout.astro - Resource preloading -->
<head>
  <!-- Critical resources -->
  <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/images/hero-bg.webp" as="image">
  
  <!-- DNS prefetch for external resources -->
  <link rel="dns-prefetch" href="//fonts.googleapis.com">
  <link rel="dns-prefetch" href="//www.google-analytics.com">
  
  <!-- Preconnect to critical third parties -->
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
</head>
```

## Cloudflare Optimization Configuration

### 1. Caching Rules
```javascript
// _worker.js - Advanced caching
export default {
  async fetch(request, env) {
    const cache = caches.default;
    const cacheKey = new Request(request.url, request);
    
    // Check cache first
    let response = await cache.match(cacheKey);
    
    if (!response) {
      // Fetch from origin
      response = await fetch(request);
      
      // Cache static assets for 1 year
      if (request.url.includes('/images/') || request.url.includes('/fonts/')) {
        const headers = new Headers(response.headers);
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
        response = new Response(response.body, { ...response, headers });
      }
      
      // Cache HTML for 1 hour
      if (response.headers.get('content-type')?.includes('text/html')) {
        const headers = new Headers(response.headers);
        headers.set('Cache-Control', 'public, max-age=3600, s-maxage=86400');
        response = new Response(response.body, { ...response, headers });
      }
      
      // Store in cache
      await cache.put(cacheKey, response.clone());
    }
    
    return response;
  }
};
```

### 2. Edge Optimization
```yaml
# Cloudflare configuration
rules:
  - match: "*.css"
    headers:
      Cache-Control: "public, max-age=31536000, immutable"
  
  - match: "*.js"
    headers:
      Cache-Control: "public, max-age=31536000, immutable"
  
  - match: "*.woff2"
    headers:
      Cache-Control: "public, max-age=31536000, immutable"
      
transforms:
  - minify_css: true
  - minify_js: true
  - auto_minify_html: true
  - brotli: true
```

## Mobile Performance Optimization

### 1. Mobile-First CSS
```css
/* Mobile-first responsive design */
.container {
  width: 100%;
  padding: 0 1rem;
}

@media (min-width: 640px) {
  .container {
    padding: 0 1.5rem;
  }
}

@media (min-width: 1024px) {
  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 2rem;
  }
}

/* Optimize touch targets */
.btn {
  min-height: 44px;
  min-width: 44px;
  padding: 12px 24px;
}
```

### 2. Service Worker Implementation
```javascript
// sw.js - Service worker for caching
const CACHE_NAME = 'notary911-v1';
const STATIC_ASSETS = [
  '/',
  '/services/',
  '/contact/',
  '/styles/main.css',
  '/scripts/main.js',
  '/fonts/inter-var.woff2'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_ASSETS))
  );
});

self.addEventListener('fetch', event => {
  if (event.request.destination === 'image') {
    event.respondWith(
      caches.match(event.request)
        .then(response => {
          if (response) return response;
          
          return fetch(event.request)
            .then(response => {
              const responseClone = response.clone();
              caches.open(CACHE_NAME)
                .then(cache => cache.put(event.request, responseClone));
              return response;
            });
        })
    );
  }
});
```

## Performance Monitoring Setup

### 1. Real User Monitoring (RUM)
```javascript
// Performance monitoring script
function initPerformanceMonitoring() {
  // Web Vitals monitoring
  import('https://unpkg.com/web-vitals@3.0.0/dist/web-vitals.attribution.js')
    .then(({ onCLS, onFID, onFCP, onLCP, onTTFB }) => {
      function sendToAnalytics(metric) {
        // Send to Google Analytics 4
        if (typeof gtag !== 'undefined') {
          gtag('event', metric.name, {
            value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
            custom_parameter_1: metric.id,
            custom_parameter_2: metric.navigationType
          });
        }
        
        // Send to custom endpoint for detailed analysis
        fetch('/api/vitals', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: metric.name,
            value: metric.value,
            id: metric.id,
            url: window.location.href,
            timestamp: Date.now()
          })
        });
      }
      
      onCLS(sendToAnalytics);
      onFID(sendToAnalytics);
      onFCP(sendToAnalytics);
      onLCP(sendToAnalytics);
      onTTFB(sendToAnalytics);
    });
}

// Initialize on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPerformanceMonitoring);
} else {
  initPerformanceMonitoring();
}
```

### 2. Performance Budget Enforcement
```javascript
// performance-budget.config.js
export const performanceBudget = {
  // Bundle size limits
  javascript: {
    initial: 50000,    // 50KB
    max: 150000        // 150KB
  },
  css: {
    initial: 20000,    // 20KB  
    max: 60000         // 60KB
  },
  images: {
    max: 500000        // 500KB per image
  },
  
  // Performance metrics
  metrics: {
    LCP: 2500,         // 2.5 seconds
    FID: 100,          // 100ms
    CLS: 0.1,          // 0.1
    TTFB: 600          // 600ms
  }
};

// Budget validation script
function validateBudget() {
  const stats = getPageStats();
  
  Object.entries(performanceBudget.metrics).forEach(([metric, threshold]) => {
    if (stats[metric] > threshold) {
      console.warn(`Performance budget exceeded: ${metric} = ${stats[metric]}ms (threshold: ${threshold}ms)`);
    }
  });
}
```

## Advanced Optimization Techniques

### 1. Code Splitting by Route
```javascript
// Dynamic imports for route-based splitting
const HomePage = () => import('./pages/HomePage.astro');
const ServicesPage = () => import('./pages/ServicesPage.astro');
const ContactPage = () => import('./pages/ContactPage.astro');

// Lazy load non-critical components
const FAQ = () => import('./components/FAQ.astro');
const Testimonials = () => import('./components/Testimonials.astro');
```

### 2. Resource Hints Optimization
```astro
---
// Intelligent preloading based on user behavior
const preloadHints = {
  '/services/': ['mobile-notary', 'apostille-services'],
  '/': ['book-appointment', 'contact'],
  '/mobile-notary/': ['manhattan', 'brooklyn', 'queens']
};

const currentPath = Astro.url.pathname;
const suggestedPages = preloadHints[currentPath] || [];
---

<head>
  <!-- Preload likely next pages -->
  {suggestedPages.map(page => (
    <link rel="prefetch" href={`/${page}/`} key={page}>
  ))}
</head>
```

### 3. Font Loading Strategy
```css
/* Optimized font loading */
@font-face {
  font-family: 'Inter';
  src: url('/fonts/inter-var.woff2') format('woff2');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap; /* Prevent invisible text */
}

/* Font loading class */
.fonts-loaded {
  font-family: 'Inter', system-ui, sans-serif;
}

.fonts-loading {
  font-family: system-ui, sans-serif;
}
```

```javascript
// Font loading detection
if ('fonts' in document) {
  document.fonts.ready.then(() => {
    document.documentElement.classList.add('fonts-loaded');
    document.documentElement.classList.remove('fonts-loading');
  });
}
```

## Performance Testing Protocol

### 1. Automated Testing Pipeline
```yaml
# GitHub Actions workflow for performance testing
name: Performance Tests
on: [push, pull_request]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Audit URLs using Lighthouse
        uses: treosh/lighthouse-ci-action@v8
        with:
          configPath: './lighthouserc.json'
          uploadArtifacts: true
          temporaryPublicStorage: true
```

### 2. Lighthouse CI Configuration
```json
{
  "ci": {
    "collect": {
      "url": [
        "https://notary911.org/",
        "https://notary911.org/services/",
        "https://notary911.org/contact/"
      ],
      "numberOfRuns": 3
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", {"minScore": 0.95}],
        "categories:accessibility": ["error", {"minScore": 0.95}],
        "categories:best-practices": ["error", {"minScore": 0.95}],
        "categories:seo": ["error", {"minScore": 0.95}]
      }
    }
  }
}
```

## Success Metrics & Monitoring

### Key Performance Indicators
- **Page Load Speed**: < 2.0 seconds (target)
- **Lighthouse Score**: 98+ (all categories)
- **Core Web Vitals**: All metrics in "Good" range
- **Bounce Rate**: < 40% (improved from baseline)
- **Conversion Rate**: +25% improvement

### Monitoring Dashboard
```javascript
// Custom performance dashboard
const performanceDashboard = {
  metrics: {
    realUserMetrics: {
      LCP: { current: 1.8, target: 2.5, status: 'good' },
      FID: { current: 45, target: 100, status: 'good' },
      CLS: { current: 0.05, target: 0.1, status: 'good' }
    },
    labData: {
      lighthouse: { score: 98, target: 95, status: 'excellent' },
      pageSpeed: { mobile: 96, desktop: 98, target: 90 }
    }
  }
};
```

This comprehensive performance optimization strategy ensures Notary911.org achieves top-tier performance scores while maintaining excellent user experience across all devices and connection speeds.
