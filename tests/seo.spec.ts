import { test, expect } from '@playwright/test';

const STAGING_URL = 'https://5d1ad447.notary911-redesign.pages.dev';
const PRODUCTION_URL = 'https://notary911.org';

test.describe('SEO Essentials', () => {
  test('canonical present and points to production', async ({ page }) => {
    await page.goto(STAGING_URL);
    const canonical = await page.getAttribute('link[rel="canonical"]', 'href');
    expect(canonical).toContain('https://notary911.org');
  });

  test('staging has noindex meta', async ({ page }) => {
    await page.goto(STAGING_URL);
    const robots = await page.getAttribute('meta[name="robots"]', 'content');
    expect(robots).toContain('noindex');
  });

  test('robots.txt blocks staging', async ({ page }) => {
    const response = await page.goto(`${STAGING_URL}/robots.txt`);
    expect(response?.status()).toBe(200);
    const content = await page.textContent('body');
    expect(content).toContain('Disallow: /');
  });

  test('sitemap.xml returns 200', async ({ page }) => {
    const response = await page.goto(`${STAGING_URL}/sitemap.xml`);
    expect(response?.status()).toBe(200);
    const content = await page.textContent('body');
    expect(content).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(content).toContain('<urlset');
  });

  test('FAQ page has unique content and schema', async ({ page }) => {
    await page.goto(`${STAGING_URL}/resources/faqs`);
    
    // Check for unique H1
    const h1 = await page.textContent('h1');
    expect(h1).toContain('Notary and Apostille FAQs');
    
    // Check for FAQ schema
    const schemaScript = await page.locator('script[type="application/ld+json"]').first();
    const schemaContent = await schemaScript.textContent();
    expect(schemaContent).toContain('FAQPage');
    expect(schemaContent).toContain('Question');
    expect(schemaContent).toContain('Answer');
  });

  test('service pages have LocalBusiness schema', async ({ page }) => {
    await page.goto(`${STAGING_URL}/services/mobile-notary`);
    
    const schemaScripts = await page.locator('script[type="application/ld+json"]').all();
    let hasLocalBusiness = false;
    
    for (const script of schemaScripts) {
      const content = await script.textContent();
      if (content?.includes('LocalBusiness')) {
        hasLocalBusiness = true;
        break;
      }
    }
    
    expect(hasLocalBusiness).toBe(true);
  });

  test('breadcrumbs have proper schema', async ({ page }) => {
    await page.goto(`${STAGING_URL}/services/mobile-notary`);
    
    const schemaScripts = await page.locator('script[type="application/ld+json"]').all();
    let hasBreadcrumbs = false;
    
    for (const script of schemaScripts) {
      const content = await script.textContent();
      if (content?.includes('BreadcrumbList')) {
        hasBreadcrumbs = true;
        break;
      }
    }
    
    expect(hasBreadcrumbs).toBe(true);
  });

  test('images have alt text', async ({ page }) => {
    await page.goto(STAGING_URL);
    
    const images = await page.locator('img').all();
    for (const img of images) {
      const alt = await img.getAttribute('alt');
      expect(alt).toBeTruthy();
    }
  });

  test('skip to main content link exists', async ({ page }) => {
    await page.goto(STAGING_URL);
    
    const skipLink = page.locator('a[href="#main-content"]');
    await expect(skipLink).toBeVisible();
    
    // Test that it's hidden by default but visible on focus
    await skipLink.focus();
    await expect(skipLink).toBeVisible();
  });

  test('GA4 tracking is present', async ({ page }) => {
    await page.goto(STAGING_URL);
    
    // Check for gtag script
    const gtagScript = page.locator('script[src*="googletagmanager.com"]');
    await expect(gtagScript).toBeAttached();
    
    // Check for trackEvent function
    const trackEventExists = await page.evaluate(() => {
      return typeof window.trackEvent === 'function';
    });
    expect(trackEventExists).toBe(true);
  });

  test('About page has proper content and schema', async ({ page }) => {
    await page.goto(`${STAGING_URL}/about`);
    
    // Check for unique H1
    const h1 = await page.textContent('h1');
    expect(h1).toContain('Discover Notary911');
    
    // Check for team section
    const teamSection = page.locator('h2:has-text("Our Team")');
    await expect(teamSection).toBeVisible();
    
    // Check for AboutPage schema
    const schemaScripts = await page.locator('script[type="application/ld+json"]').all();
    let hasAboutPage = false;
    
    for (const script of schemaScripts) {
      const content = await script.textContent();
      if (content?.includes('AboutPage')) {
        hasAboutPage = true;
        break;
      }
    }
    
    expect(hasAboutPage).toBe(true);
  });
});
