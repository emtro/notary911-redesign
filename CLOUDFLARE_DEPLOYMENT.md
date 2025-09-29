# Cloudflare Pages Deployment Guide - Notary911.org

## 🚀 Deployment Setup

### 1. Connect GitHub Repository

1. Go to [Cloudflare Pages Dashboard](https://dash.cloudflare.com/pages)
2. Click "Create a project" → "Connect to Git"
3. Select your GitHub repository: `Website redesign`
4. Configure build settings:

**Build Configuration:**
```
Build command: npm run build
Build output directory: dist
Root directory: (leave blank)
Environment variables: Node.js
```

### 2. Environment Variables

Set these in Cloudflare Pages → Settings → Environment Variables:

**Production Environment:**
```
RESEND_API_KEY=your-resend-api-key-here
ADMIN_EMAIL=admin@notary911.org
GOOGLE_CALENDAR_WEBHOOK=your-google-calendar-webhook-url
```

**Preview Environment (optional):**
```
RESEND_API_KEY=your-test-api-key
ADMIN_EMAIL=test@notary911.org
GOOGLE_CALENDAR_WEBHOOK=your-test-webhook
```

### 3. Custom Domain Setup

1. **Add Custom Domain:**
   - Go to Pages → notary911-redesign → Custom domains
   - Add `notary911.org` and `www.notary911.org`

2. **DNS Configuration:**
   ```
   Type: CNAME
   Name: www
   Content: notary911-redesign.pages.dev
   
   Type: CNAME  
   Name: @
   Content: notary911-redesign.pages.dev
   ```

3. **SSL Certificate:**
   - SSL will be automatically provisioned
   - Force HTTPS redirect will be enabled

### 4. Performance Optimization

**Caching Rules (Pages → Speed → Caching):**
```
Static Assets (/*.css, /*.js, /*.woff2):
- Cache Level: Standard
- Edge TTL: 1 year
- Browser TTL: 1 year

HTML Pages (/*.html):
- Cache Level: Standard  
- Edge TTL: 1 hour
- Browser TTL: 1 hour

API Routes (/api/*):
- Cache Level: Bypass
```

**Speed Optimizations:**
- ✅ Auto Minify: CSS, JavaScript, HTML
- ✅ Brotli Compression
- ✅ HTTP/3 (QUIC)
- ✅ 0-RTT Connection Resumption

### 5. Monitoring & Analytics

**Setup Web Analytics:**
1. Go to Analytics & Logs → Web Analytics
2. Add `notary911.org` as a site
3. Copy the beacon token
4. Add to your Layout.astro component

**Performance Monitoring:**
```javascript
// Add to Layout.astro <head>
<script>
if (typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
  // Web Vitals monitoring
  import('https://unpkg.com/web-vitals@3.0.0/dist/web-vitals.attribution.js')
    .then(({ onCLS, onFID, onFCP, onLCP, onTTFB }) => {
      function sendToCloudflare(metric) {
        navigator.sendBeacon('/api/vitals', JSON.stringify(metric));
      }
      
      onCLS(sendToCloudflare);
      onFID(sendToCloudflare);
      onFCP(sendToCloudflare);
      onLCP(sendToCloudflare);
      onTTFB(sendToCloudflare);
    });
}
</script>
```

## 🔧 Build & Deploy Process

### Automatic Deployments

**Production (main branch):**
- Triggers on push to `main`
- Deploys to `notary911.org`
- Full optimization enabled

**Preview (feature branches):**
- Triggers on push to any branch
- Deploys to `<branch>-notary911-redesign.pages.dev`
- Same build process, test environment variables

### Manual Deployment

```bash
# Install Wrangler CLI (optional)
npm install -g wrangler

# Preview locally with Cloudflare runtime
npx wrangler pages dev dist

# Manual deploy (if needed)
npx wrangler pages deploy dist --project-name=notary911-redesign
```

## 📊 Performance Targets

### Core Web Vitals Goals
- **LCP (Largest Contentful Paint)**: < 1.5s (target with Cloudflare edge)
- **FID (First Input Delay)**: < 50ms
- **CLS (Cumulative Layout Shift)**: < 0.1
- **TTFB (Time to First Byte)**: < 200ms (edge locations)

### Expected Performance Improvements
- **Global Load Times**: 40-60% faster with 275+ edge locations
- **API Response Times**: < 100ms for booking submissions
- **Cache Hit Ratio**: >95% for static assets
- **Uptime**: 99.99% SLA

## 🔒 Security Features

**Automatic Security:**
- ✅ DDoS Protection (Unlimited)
- ✅ Bot Management
- ✅ SSL/TLS Encryption (TLS 1.3)
- ✅ Security Headers
- ✅ DNSSEC

**Additional Security Headers:**
```javascript
// Add to astro.config.mjs
export default defineConfig({
  // ... existing config
  adapter: cloudflare({
    platformProxy: {
      enabled: true
    },
    routes: {
      include: ['/api/*'],
      exclude: ['/admin/*']
    }
  }),
  // Security headers
  server: {
    headers: {
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
    }
  }
});
```

## 🚨 Troubleshooting

### Common Issues

**Build Failures:**
```bash
# Check Node.js version (should be 18+)
node --version

# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Test build locally
npm run build
```

**API Route Issues:**
```bash
# Test API locally with Cloudflare runtime
npx wrangler pages dev dist --port 3000

# Check environment variables
curl -X POST http://localhost:3000/api/booking \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

**Domain Issues:**
- Verify DNS records are pointing to Cloudflare
- Check SSL certificate status in dashboard
- Ensure domain is added to Pages project

### Support Resources
- [Cloudflare Pages Documentation](https://developers.cloudflare.com/pages/)
- [Astro Cloudflare Guide](https://docs.astro.build/en/guides/integrations-guide/cloudflare/)
- [Community Support](https://community.cloudflare.com/)

## 📈 Post-Deployment Checklist

- [ ] Verify all pages load correctly
- [ ] Test booking form submission
- [ ] Check email notifications work
- [ ] Validate SSL certificate
- [ ] Test mobile responsiveness
- [ ] Run Lighthouse audit (target: 95+ all categories)
- [ ] Set up monitoring alerts
- [ ] Submit updated sitemap to Google Search Console
- [ ] Update DNS records if migrating from existing site

Your Notary911.org website is now optimized for Cloudflare Pages with hybrid static/server functionality!
