# Cloudflare Beacon Script Cache Optimization

## Issue
PageSpeed Insights reports inefficient cache lifetimes for the Cloudflare utility script:
- **Resource**: `/beacon.min.js/vcd15cbe…` from `static.cloudflareinsights.com`
- **Current Cache TTL**: 1 day
- **Transfer Size**: 7 KiB
- **Potential Savings**: 3 KiB

## Root Cause
The Cloudflare beacon script is automatically injected by Cloudflare for analytics and performance monitoring. This external resource is only cached for 1 day, which is inefficient for a static utility script.

## Solutions

### Option 1: Cloudflare Page Rules (Recommended)
1. Log into your Cloudflare dashboard
2. Go to **Rules** → **Page Rules**
3. Create a new page rule with these settings:
   - **URL Pattern**: `*static.cloudflareinsights.com/beacon.min.js*`
   - **Settings**:
     - **Cache Level**: Cache Everything
     - **Edge Cache TTL**: 1 month (or longer)
     - **Browser Cache TTL**: 1 month

### Option 2: Cloudflare Transform Rules
1. Go to **Rules** → **Transform Rules** → **HTTP Response Header Modification**
2. Create a rule with:
   - **When incoming requests match**:
     - **Hostname** equals `static.cloudflareinsights.com`
     - **Path** starts with `/beacon.min.js`
   - **Then**:
     - **Set dynamic** → **Cache-Control** → `public, max-age=2592000, immutable`

### Option 3: Cloudflare Workers (Advanced)
If you need more control, you can use a Cloudflare Worker to intercept and modify the response headers:

```javascript
addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const response = await fetch(request)
  
  // Check if this is the beacon script
  if (request.url.includes('static.cloudflareinsights.com/beacon.min.js')) {
    const newResponse = new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: {
        ...response.headers,
        'Cache-Control': 'public, max-age=2592000, immutable',
        'CDN-Cache-Control': 'max-age=2592000'
      }
    })
    return newResponse
  }
  
  return response
}
```

## Expected Results
- **Cache TTL**: Extended to 1 month (2,592,000 seconds)
- **Transfer Size Reduction**: ~3 KiB savings on repeat visits
- **Performance Improvement**: Faster loading for returning visitors
- **PageSpeed Score**: Improved cache efficiency score

## Verification
After implementing the solution:
1. Clear your browser cache
2. Visit your site
3. Check the Network tab in DevTools for the beacon script
4. Verify the `Cache-Control` header shows the new TTL
5. Run PageSpeed Insights again to confirm the warning is resolved

## Additional Notes
- The beacon script is used for Cloudflare's Web Analytics and performance monitoring
- Extending its cache lifetime won't affect functionality
- This optimization primarily benefits returning visitors
- Consider implementing Option 1 (Page Rules) as it's the simplest and most effective approach
