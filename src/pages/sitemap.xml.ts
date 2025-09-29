import type { APIRoute } from 'astro'
import { getCollection } from 'astro:content'
import { SITE_URL } from '../lib/env'

const pageModules = import.meta.glob('./**/*.astro', { eager: true });

const convertPathToRoute = (filePath: string) => {
  if (
    filePath.includes('/api/') ||
    filePath.includes('/components/') ||
    filePath.includes('test-')
  ) {
    return null;
  }

  // Allow dynamic routes - we'll handle them separately
  if (filePath.includes('[')) {
    return null;
  }

  let route = filePath
    .replace('./', '/')
    .replace(/index\.astro$/, '')
    .replace(/\.astro$/, '');

  if (!route) {
    route = '/';
  }

  route = route.replace(/\/\//g, '/');

  return route;
};

const priorityForRoute = (route: string) => {
  if (route === '/') return '1.0';
  if (route.startsWith('/services')) return '0.9';
  if (route.startsWith('/apostille/') && !route.endsWith('/')) return '0.85'; // Individual country pages
  if (route.startsWith('/locations')) return '0.85';
  if (route.startsWith('/resources')) return '0.8';
  if (route.startsWith('/team/')) return '0.75'; // Team member pages
  if (route.startsWith('/about') || route.startsWith('/contact')) return '0.75';
  return '0.7';
};

export const GET: APIRoute = async () => {
  const baseUrl = SITE_URL.replace(/\/$/, '');
  const routes = new Set<string>();

  // Add static routes
  Object.keys(pageModules).forEach((filePath) => {
    const route = convertPathToRoute(filePath);
    if (route) {
      routes.add(route);
    }
  });

  // Add location collection pages
  const locationEntries = await getCollection('locations');
  locationEntries.forEach((entry) => {
    routes.add(`/locations/${entry.slug}/`);
  });

  // Add country collection pages
  const countryEntries = await getCollection('countries');
  countryEntries.forEach((entry) => {
    routes.add(`/apostille/${entry.slug}/`);
  });

  // Add team member pages
  const teamMembers = [
    'marcin-t-kirkley',
    'ronell-s-kirkley', 
    'tariq-k-george',
    'ivan-guan',
    'steven-hernandez'
  ];
  teamMembers.forEach((member) => {
    routes.add(`/team/${member}/`);
  });

  const urls = Array.from(routes)
    .sort((a, b) => a.localeCompare(b))
    .map((route) => {
      const loc = `${baseUrl}${route}`;
      return `<url>
  <loc>${loc}</loc>
  <lastmod>${new Date().toISOString()}</lastmod>
  <changefreq>weekly</changefreq>
  <priority>${priorityForRoute(route)}</priority>
</url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml' }
  });
}
