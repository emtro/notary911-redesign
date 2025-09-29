import { defineCollection, z } from 'astro:content';

const locations = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    city: z.string(),
    state: z.string(),
    metro: z.string().optional(),
    neighborhoods: z.array(z.string()).default([]),
    streets: z.array(z.string()).default([]),
    landmarks: z.array(z.string()).default([]),
    courthouses: z.array(z.string()).default([]),
    hospitals: z.array(z.string()).default([]),
    universities: z.array(z.string()).default([]),
    altMeetups: z.array(z.string()).default([]),
    geo: z.object({
      latitude: z.number().optional(),
      longitude: z.number().optional(),
    }).optional(),
    seo: z.object({
      title: z.string(),
      description: z.string(),
      canonical: z.string().url(),
    }),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).default([
      { q: 'How fast can you arrive?', a: 'We typically arrive within 1–2 hours depending on neighborhood and time of day.' },
      { q: 'Do you handle state and federal apostilles?', a: 'Yes, we handle both with courier service as needed.' },
      { q: 'Do translations include notarization?', a: 'Yes, certified translations with notarization are available upon request.' }
    ]),
    lastReviewed: z.string(),
    // Add optional fields for internal links
    notary: z.string().optional(),
    apostille: z.string().optional(),
    translation: z.string().optional(),
    siblings: z.array(z.string()).optional(),
  })
});

const countries = defineCollection({
  type: 'content',
  schema: z.object({
    name: z.string(),
    slug: z.string().optional(),
    flagAlt: z.string().optional(),
    hagueMember: z.boolean(),
    hagueJoinYear: z.number().optional(),
    localName: z.string().optional(), // native language name
    languages: z.array(z.string()).optional(),
    consulateNYC: z.string().optional(), // address or link
    consulateMiami: z.string().optional(),
    officialLinks: z.array(z.object({ label: z.string(), url: z.string() })).optional(),
    commonUseCases: z.array(z.string()).optional(),
    requiredDocsNotes: z.array(z.string()).optional(),
    translationNotes: z.array(z.string()).optional(),
    quirks: z.array(z.string()).optional(),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
    related: z.array(z.string()).optional(), // slugs of related countries/regions
    testimonial: z.object({ quote: z.string(), name: z.string().optional(), city: z.string().optional() }).optional(),
    lastReviewed: z.string().optional(),
    // SEO fields
    seo: z.object({
      title: z.string().optional(),
      description: z.string().optional(),
      canonical: z.string().url().optional(),
    }).optional(),
  })
});

export const collections = { locations, countries };
