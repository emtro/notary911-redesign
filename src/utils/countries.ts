// Country utilities and helpers
import { getCollection } from 'astro:content';

export interface CountryData {
  name: string;
  slug: string;
  hagueMember: boolean;
  hagueJoinYear?: number;
  localName?: string;
  languages?: string[];
  related?: string[];
}

// Get all countries with basic data
export async function getAllCountries(): Promise<CountryData[]> {
  const countries = await getCollection('countries');
  return countries.map(country => ({
    name: country.data.name,
    slug: country.slug,
    hagueMember: country.data.hagueMember,
    hagueJoinYear: country.data.hagueJoinYear,
    localName: country.data.localName,
    languages: country.data.languages,
    related: country.data.related
  }));
}

// Get countries by Hague membership status
export async function getCountriesByHagueStatus(isHagueMember: boolean): Promise<CountryData[]> {
  const countries = await getAllCountries();
  return countries.filter(country => country.hagueMember === isHagueMember);
}

// Get countries by language
export async function getCountriesByLanguage(language: string): Promise<CountryData[]> {
  const countries = await getAllCountries();
  return countries.filter(country => 
    country.languages?.some(lang => 
      lang.toLowerCase().includes(language.toLowerCase())
    )
  );
}

// Get related countries for a given country
export async function getRelatedCountries(countrySlug: string): Promise<CountryData[]> {
  const countries = await getAllCountries();
  const targetCountry = countries.find(c => c.slug === countrySlug);
  
  if (!targetCountry?.related) return [];
  
  return countries.filter(country => 
    targetCountry.related!.includes(country.slug)
  );
}

// Generate country page title
export function generateCountryTitle(countryName: string, hagueMember: boolean): string {
  return hagueMember 
    ? `Apostille for ${countryName} - Fast & Reliable Service`
    : `Document Legalization for ${countryName} - Complete Process`;
}

// Generate country page description
export function generateCountryDescription(countryName: string, hagueMember: boolean, localName?: string): string {
  const displayName = localName ? `${countryName} (${localName})` : countryName;
  
  return hagueMember
    ? `Get your documents apostilled for ${displayName}. Fast turnaround, certified translations, and expert guidance. We handle NY and federal documents.`
    : `Complete document legalization for ${displayName}. Full authentication process including notarization, state authentication, and consulate legalization.`;
}

// Generate canonical URL for country page
export function generateCountryCanonical(slug: string): string {
  return `https://notary911.com/apostille/${slug}/`;
}

// Get popular countries for internal linking
export const POPULAR_COUNTRIES = [
  'spain', 'argentina', 'china', 'mexico', 'brazil', 'france', 'germany', 
  'italy', 'portugal', 'poland', 'ukraine', 'russia', 'india', 'japan',
  'south-korea', 'australia', 'canada', 'united-kingdom', 'ireland',
  'sweden', 'norway', 'denmark', 'finland', 'netherlands', 'belgium', 
  'switzerland', 'austria', 'czech-republic', 'hungary'
];

// Get countries by region
export const COUNTRIES_BY_REGION = {
  'europe': [
    'spain', 'france', 'germany', 'italy', 'portugal', 'poland', 'ukraine', 'russia', 
    'united-kingdom', 'ireland', 'sweden', 'norway', 'denmark', 'finland', 
    'czech-republic', 'hungary', 'netherlands', 'belgium', 'switzerland', 'austria',
    'greece', 'romania', 'bulgaria', 'croatia', 'slovenia', 'slovakia', 
    'lithuania', 'latvia', 'estonia'
  ],
  'latin-america': ['argentina', 'mexico', 'brazil', 'chile', 'colombia', 'peru', 'venezuela'],
  'asia': ['china', 'india', 'japan', 'south-korea', 'singapore', 'taiwan'],
  'north-america': ['canada', 'mexico'],
  'oceania': ['australia', 'new-zealand']
};

// Validate country slug
export function isValidCountrySlug(slug: string): boolean {
  return /^[a-z0-9-]+$/.test(slug);
}

// Generate breadcrumb items for country page
export function generateBreadcrumbs(countryName: string, currentPath: string) {
  const baseUrl = 'https://notary911.com';
  return [
    { name: 'Home', url: `${baseUrl}/` },
    { name: 'Apostille Services', url: `${baseUrl}/apostille/` },
    { name: countryName, url: `${baseUrl}${currentPath}` }
  ];
}
