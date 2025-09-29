import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async () => {
  const countries = await getCollection('countries');
  
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${countries.map(country => {
    const lastmod = country.data.lastReviewed 
      ? new Date(country.data.lastReviewed).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0];
    
    // Use country.slug if country.data.slug is undefined
    const slug = country.data.slug || country.slug;
    
    return `  <url>
    <loc>https://notary911.com/apostille/${slug}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`;
  }).join('\n')}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600'
    }
  });
};
