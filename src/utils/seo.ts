// SEO utilities for country pages
import type { CollectionEntry } from 'astro:content';

export interface SEOData {
  title: string;
  description: string;
  canonical: string;
  ogImage?: string;
  ogType?: string;
  noindex?: boolean;
}

// Generate canonical URL
export function generateCanonical(pathname: string): string {
  const baseUrl = 'https://notary911.com';
  return `${baseUrl}${pathname}`;
}

// Generate country-specific SEO data
export function generateCountrySEO(
  countryData: CollectionEntry<'countries'>['data'],
  pathname: string
): SEOData {
  const title = countryData.seo?.title || 
    (countryData.hagueMember 
      ? `Apostille for ${countryData.name} - Fast & Reliable Service | Notary911`
      : `Document Legalization for ${countryData.name} - Complete Process | Notary911`
    );
    
  const description = countryData.seo?.description ||
    (countryData.hagueMember
      ? `Get your documents apostilled for ${countryData.name}. Fast turnaround, certified translations, and expert guidance. We handle NY and federal documents.`
      : `Complete document legalization for ${countryData.name}. Full authentication process including notarization, state authentication, and consulate legalization.`
    );

  return {
    title,
    description,
    canonical: countryData.seo?.canonical || generateCanonical(pathname),
    ogType: 'article',
    noindex: false
  };
}

// Generate FAQ JSON-LD schema
export function generateFAQSchema(faqs: Array<{ q: string; a: string }>) {
  if (!faqs || faqs.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a
      }
    }))
  };
}

// Generate breadcrumb schema
export function generateBreadcrumbSchema(breadcrumbs: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url
    }))
  };
}

// Generate local business schema (for site-wide use)
export function generateLocalBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': 'https://notary911.com/#organization',
    name: 'Notary911',
    description: 'Professional mobile notary, apostille, and translation services in New York City and Miami',
    url: 'https://notary911.com',
    telephone: '+1-555-NOTARY-1',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '123 Main Street',
      addressLocality: 'New York',
      addressRegion: 'NY',
      postalCode: '10001',
      addressCountry: 'US'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 40.7128,
      longitude: -74.0060
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '09:00',
        closes: '21:30'
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday', 'Sunday'],
        opens: '10:00',
        closes: '18:00'
      }
    ],
    serviceArea: {
      '@type': 'GeoCircle',
      geoMidpoint: {
        '@type': 'GeoCoordinates',
        latitude: 40.7128,
        longitude: -74.0060
      },
      geoRadius: '50000'
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Notary Services',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Mobile Notary Services'
          }
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Apostille Services'
          }
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Translation Services'
          }
        }
      ]
    }
  };
}

// Generate meta tags for country pages
export function generateMetaTags(seoData: SEOData) {
  return {
    title: seoData.title,
    description: seoData.description,
    canonical: seoData.canonical,
    'og:title': seoData.title,
    'og:description': seoData.description,
    'og:url': seoData.canonical,
    'og:type': seoData.ogType || 'article',
    'og:image': seoData.ogImage || 'https://notary911.com/images/og-default.jpg',
    'twitter:card': 'summary_large_image',
    'twitter:title': seoData.title,
    'twitter:description': seoData.description,
    'twitter:image': seoData.ogImage || 'https://notary911.com/images/og-default.jpg',
    robots: seoData.noindex ? 'noindex,nofollow' : 'index,follow'
  };
}
