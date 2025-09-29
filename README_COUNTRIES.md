# Country Apostille Pages System

This document describes the country pages system for Notary911, which provides unique, SEO-optimized pages for document authentication in different countries.

## Overview

The system generates individual pages for each country with:
- Unique content based on country-specific data
- SEO optimization with structured data
- Responsive design with Tailwind CSS
- Fast static generation
- Easy content management

## File Structure

```
/src
  /content/countries/          # Country content files
    spain.md                   # Example country file
    argentina.md
    china.md
    ...
  /components/Country/         # Country-specific components
    CountryBreadcrumbs.astro
    CountryHero.astro
    CountryFacts.astro
    CountryUseCases.astro
    CountryDocsList.astro
    CountryFAQ.astro
    CountryCTA.astro
    CountryRelatedLinks.astro
  /layouts/
    CountryLayout.astro        # Main layout for country pages
  /pages/
    /apostille/
      [slug].astro            # Dynamic route for country pages
      index.astro             # Countries hub page
    /sitemaps/
      countries.xml.ts        # Countries sitemap
  /utils/
    countries.ts              # Country utilities
    seo.ts                    # SEO utilities
```

## Content Schema

Each country file should include these fields in the frontmatter:

### Required Fields
- `name`: Country name (e.g., "Spain")
- `hagueMember`: Boolean indicating Hague Convention membership

### Optional Fields
- `slug`: URL slug (auto-generated from filename if not provided)
- `flagAlt`: Alt text for flag image
- `hagueJoinYear`: Year country joined Hague Convention
- `localName`: Native language name
- `languages`: Array of official languages
- `consulateNYC`: NYC consulate URL or address
- `consulateMiami`: Miami consulate URL or address
- `officialLinks`: Array of official resource links
- `commonUseCases`: Array of common document types
- `requiredDocsNotes`: Array of document requirements
- `translationNotes`: Array of translation requirements
- `quirks`: Array of special considerations
- `faqs`: Array of FAQ objects with `q` and `a` properties
- `related`: Array of related country slugs
- `testimonial`: Object with quote, name, and city
- `lastReviewed`: Last review date
- `seo`: Object with custom title, description, and canonical URL

## Creating a New Country Page

1. Create a new markdown file in `/src/content/countries/`
2. Use the filename as the URL slug (e.g., `france.md` → `/apostille/france/`)
3. Fill in the frontmatter with country-specific data
4. Add at least 5 unique elements to ensure content uniqueness
5. Include country-specific FAQs
6. Set the `lastReviewed` date

### Example Country File

```markdown
---
name: France
hagueMember: true
hagueJoinYear: 1965
localName: "République française"
languages: ["French"]
consulateNYC: "https://consulfrance-newyork.org/"
consulateMiami: "https://miami.consulfrance.org/"
officialLinks:
  - { label: "Hague Apostille – France", url: "https://www.hcch.net/en/states/authorities/details3/?aid=352" }
commonUseCases:
  - "Birth certificates for dual citizenship"
  - "FBI background checks for work/study in France"
  - "University transcripts for graduate programs"
requiredDocsNotes:
  - "Long-form birth certificates preferred"
  - "Some universities require apostilled transcripts"
translationNotes:
  - "Certified translations to French may be required"
  - "Sworn translators (traducteurs assermentés) are preferred"
quirks:
  - "Not all regional authorities accept photocopies"
  - "Processing times can vary by region"
faqs:
  - { q: "Can I apostille US documents for use in France?", a: "Yes. We handle NY-issued documents and federally-issued documents." }
  - { q: "How long does it take?", a: "Standard turnaround 3–7 business days." }
related: ["spain", "italy", "germany", "belgium"]
testimonial:
  quote: "Notary911 made the process so easy for my move to Paris."
  name: "Marie Dubois"
  city: "Manhattan, NY"
lastReviewed: "2025-01-20"
---

**Case study:** We recently helped a client get their NY birth certificate apostilled for a job in Lyon. The entire process was completed in 5 business days.
```

## SEO Features

### Automatic SEO
- Canonical URLs
- Meta descriptions
- Open Graph tags
- Twitter Card tags
- Structured data (FAQ, BreadcrumbList, LocalBusiness)

### Content Uniqueness
Each country page must include at least 5 unique elements:
1. Hague membership status and join year
2. Consulate/Embassy presence in NYC/Miami
3. Official authority links
4. Common use cases
5. Required docs notes
6. Translation notes
7. Special quirks
8. Country-specific FAQs
9. Testimonial or case study
10. Local name and language list

## Components

### CountryLayout.astro
Main layout that handles SEO, structured data, and page structure.

### Country Components
- **CountryBreadcrumbs**: Navigation breadcrumbs
- **CountryHero**: Hero section with country info
- **CountryFacts**: Key country information
- **CountryUseCases**: Common document types
- **CountryDocsList**: Document requirements and notes
- **CountryFAQ**: Frequently asked questions
- **CountryCTA**: Contact form and call-to-action
- **CountryRelatedLinks**: Links to related countries

## Utilities

### countries.ts
- `getAllCountries()`: Get all countries data
- `getCountriesByHagueStatus()`: Filter by Hague membership
- `getCountriesByLanguage()`: Filter by language
- `getRelatedCountries()`: Get related countries
- `generateBreadcrumbs()`: Generate breadcrumb data

### seo.ts
- `generateCountrySEO()`: Generate SEO data
- `generateFAQSchema()`: Generate FAQ structured data
- `generateBreadcrumbSchema()`: Generate breadcrumb structured data
- `generateLocalBusinessSchema()`: Generate business structured data

## Sitemap

The system automatically generates a sitemap at `/sitemaps/countries.xml` with:
- All country page URLs
- Last modified dates
- Change frequency
- Priority levels

## Performance

- Static generation for fast loading
- Optimized images and assets
- Minimal JavaScript
- Tailwind CSS for styling
- Compressed HTML output

## Maintenance

### Adding New Countries
1. Create new markdown file in `/src/content/countries/`
2. Fill in required and optional fields
3. Ensure content uniqueness
4. Test the build: `npm run build`
5. Verify SEO and structured data

### Updating Existing Countries
1. Edit the markdown file
2. Update `lastReviewed` date
3. Test the build
4. Verify changes

### Content Quality Checklist
- [ ] At least 5 unique elements present
- [ ] Country-specific FAQs included
- [ ] All required fields filled
- [ ] Content is accurate and up-to-date
- [ ] `lastReviewed` date updated
- [ ] Related countries specified
- [ ] Testimonial or case study included

## Testing

### Build Test
```bash
npm run build
```

### SEO Validation
The build process includes structured data validation. Check the output for any warnings or errors.

### Manual Testing
1. Visit `/apostille/` to see the countries hub
2. Click on individual country pages
3. Verify breadcrumbs work
4. Check FAQ functionality
5. Test contact forms
6. Verify related links

## Future Enhancements

- Add country flags and maps
- Implement client-side search
- Add country filtering by region
- Create admin interface for content management
- Add analytics tracking
- Implement A/B testing for CTAs

## Support

For questions or issues with the country pages system, refer to:
- Astro documentation: https://docs.astro.build/
- Tailwind CSS documentation: https://tailwindcss.com/docs
- Schema.org documentation: https://schema.org/
