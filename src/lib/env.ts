// Environment utilities for SEO and deployment
export const SITE_URL = process.env.PUBLIC_SITE_URL || 'https://notary911.com'
export const IS_STAGING = Boolean(
  process.env.CF_PAGES_URL?.includes('.pages.dev') || 
  process.env.CF_PAGES_BRANCH !== 'main' ||
  SITE_URL.includes('.pages.dev')
) && false // Temporarily disabled for production launch

// Canonical URL helper
export const canonicalFor = (path = '/') => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return `https://notary911.com${cleanPath}`
}

// Organization data for structured data
export const ORGANIZATION_DATA = {
  name: 'Notary911',
  url: 'https://notary911.com',
  logo: 'https://notary911.com/images/logo.svg',
  telephone: '+1-646-350-2807',
  email: 'info@notary911.com',
  priceRange: '$$',
  areaServed: ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island', 'Miami'],
  openingHours: 'Mo-Fr 09:00-21:30, Sa-Su 10:00-21:00'
}
