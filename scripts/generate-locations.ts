import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';

const SITEMAP_URL = 'https://notary911-redesign.pages.dev/sitemap.xml';
const ROOT = path.resolve(process.cwd(), 'src/content/locations');

function fetch(url: string): Promise<string> {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

function parseLocationSlugs(xml: string): string[] {
  const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g)).map(m => m[1]);
  const locUrls = urls.filter(u => /\/locations\//.test(u));
  const slugs = locUrls
    .map(u => u.split('/').filter(Boolean).pop() || '')
    .filter(Boolean);
  return Array.from(new Set(slugs));
}

function inferCityState(slug: string) {
  const map: Record<string, { city: string; state: string; metro?: string }> = {
    'new-york-city': { city: 'New York', state: 'NY', metro: 'NYC' },
    'manhattan': { city: 'Manhattan', state: 'NY', metro: 'NYC' },
    'brooklyn': { city: 'Brooklyn', state: 'NY', metro: 'NYC' },
    'queens': { city: 'Queens', state: 'NY', metro: 'NYC' },
    'bronx': { city: 'Bronx', state: 'NY', metro: 'NYC' },
    'staten-island': { city: 'Staten Island', state: 'NY', metro: 'NYC' },
    'miami': { city: 'Miami', state: 'FL', metro: 'Miami-Dade' },
  };
  return map[slug] ?? { city: slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), state: '' };
}

// Deep localization seeds for boroughs + Miami
function localizedSeeds(slug: string) {
  const seeds: Record<string, any> = {
    'manhattan': {
      neighborhoods: [
        'Financial District','Battery Park City','Tribeca','SoHo','Nolita','Greenwich Village','West Village','Chelsea',
        'Flatiron','Gramercy','Kips Bay','Murray Hill','Midtown','Hudson Yards','Hell\'s Kitchen','Upper West Side',
        'Upper East Side','Lenox Hill','Carnegie Hill','Harlem','East Harlem','Morningside Heights','Washington Heights','Inwood'
      ],
      streets: ['Broadway','Wall Street','Fifth Avenue','Park Avenue','Lexington Avenue','Madison Avenue','Houston Street','14th Street','23rd Street','34th Street','42nd Street','125th Street','Amsterdam Avenue'],
      landmarks: ['One World Trade Center','New York Stock Exchange','Federal Hall','Brookfield Place','Empire State Building','Rockefeller Center','Bryant Park','Grand Central Terminal','United Nations Headquarters','The Met','Central Park','Columbus Circle'],
      courthouses: ['New York County Supreme Court','NYC Civil Court (NY County)','U.S. District Court SDNY','Thurgood Marshall U.S. Courthouse'],
      hospitals: ['NYU Langone Health','Mount Sinai Hospital','NewYork-Presbyterian/Weill Cornell','Lenox Hill Hospital','Mount Sinai West','Harlem Hospital Center'],
      universities: ['Columbia University','Barnard College','New York University','The New School','CUNY Graduate Center','Baruch College'],
      altMeetups: ['Oculus at WTC','NYSE steps','Vessel at Hudson Yards','601 Lexington public atrium']
    },
    'brooklyn': {
      neighborhoods: [
        'Brooklyn Heights','DUMBO','Downtown Brooklyn','Fort Greene','Clinton Hill','Williamsburg','Greenpoint','Bushwick',
        'Bedford-Stuyvesant','Crown Heights','Prospect Heights','Park Slope','Gowanus','Carroll Gardens','Cobble Hill',
        'Red Hook','Sunset Park','Bay Ridge','Kensington','Flatbush','Ditmas Park','Borough Park','Sheepshead Bay','Coney Island'
      ],
      streets: ['Flatbush Avenue','Atlantic Avenue','Bedford Avenue','Fulton Street','Eastern Parkway','Kings Highway','Ocean Parkway','13th Avenue'],
      landmarks: ['Brooklyn Bridge','Brooklyn Borough Hall','Barclays Center','Brooklyn Museum','Prospect Park','Domino Park','Brooklyn Navy Yard','Industry City'],
      courthouses: ['Kings County Supreme Court','Kings County Civil Court','U.S. Bankruptcy Court (EDNY)'],
      hospitals: ['NYU Langone Hospital—Brooklyn','Maimonides Medical Center','The Brooklyn Hospital Center','Kings County Hospital'],
      universities: ['Pratt Institute','Brooklyn College','NYU Tandon School of Engineering','St. Francis College'],
      altMeetups: ['Borough Hall plaza','Under the arch in DUMBO','Grand Army Plaza library']
    },
    'queens': {
      neighborhoods: [
        'Long Island City','Astoria','Steinway','Sunnyside','Woodside','Jackson Heights','Elmhurst','Corona','Flushing',
        'Murray Hill','Forest Hills','Rego Park','Kew Gardens','Jamaica','Hollis','St. Albans','Rockaway Beach'
      ],
      streets: ['Queens Boulevard','Northern Boulevard','Roosevelt Avenue','Broadway (Astoria)','Hillside Avenue','Jamaica Avenue'],
      landmarks: ['Citi Field','USTA Billie Jean King National Tennis Center','MoMA PS1','Gantry Plaza State Park','Flushing Meadows–Corona Park','The Unisphere'],
      courthouses: ['Queens County Supreme Court','Queens Civil Court','Queens County Family Court'],
      hospitals: ['NY-Presbyterian Queens','Elmhurst Hospital Center','Long Island Jewish Forest Hills','Mount Sinai Queens'],
      universities: ['Queens College','LaGuardia Community College','St. John\'s University'],
      altMeetups: ['Hunters Point library terrace','Astoria Park track entrance','Citi Field rotunda']
    },
    'bronx': {
      neighborhoods: ['Mott Haven','Port Morris','Melrose','Morrisania','Fordham','Belmont','Kingsbridge','Riverdale','Norwood','Throggs Neck','Pelham Bay','City Island'],
      streets: ['Grand Concourse','Fordham Road','Third Avenue','White Plains Road','Bruckner Boulevard','Boston Road'],
      landmarks: ['Yankee Stadium','Bronx Zoo','New York Botanical Garden','Wave Hill','Pelham Bay Park'],
      courthouses: ['Bronx County Hall of Justice','Bronx Civil Court'],
      hospitals: ['Montefiore Medical Center','Jacobi Medical Center','Lincoln Medical Center'],
      universities: ['Fordham University (Rose Hill)','Manhattan College'],
      altMeetups: ['Yankee Stadium 161 St entrance','Botanical Garden Mosholu gate','Hub Third Ave plaza']
    },
    'staten-island': {
      neighborhoods: ['St. George','Tompkinsville','Stapleton','New Brighton','West Brighton','Grasmere','New Dorp','Great Kills','Tottenville'],
      streets: ['Hylan Boulevard','Richmond Avenue','Victory Boulevard','Bay Street'],
      landmarks: ['Staten Island Ferry Terminal','Snug Harbor','Historic Richmond Town'],
      courthouses: ['Richmond County Supreme Court','Staten Island Civil Court'],
      hospitals: ['Richmond University Medical Center','Staten Island University Hospital'],
      universities: ['Wagner College','St. John\'s University—Staten Island'],
      altMeetups: ['Ferry Terminal concourse','Snug Harbor archway','New Dorp Lane station area']
    },
    'new-york-city': {
      neighborhoods: ['All five boroughs'],
      streets: ['I-278','FDR Drive','West Side Highway'],
      landmarks: ['City Hall','One WTC','Empire State Building'],
      courthouses: ['NY County Supreme Court','Kings County Supreme Court'],
      hospitals: ['NY-Presbyterian','NYU Langone','Mount Sinai'],
      universities: ['CUNY','Columbia','NYU'],
      altMeetups: ['City Hall Park','Bryant Park']
    },
    'miami': {
      neighborhoods: ['Brickell','Downtown','Wynwood','Design District','Edgewater','Midtown','Little Havana','Coconut Grove','Coral Way','MiMo District','Allapattah','Overtown','Little River','Upper Eastside'],
      streets: ['Biscayne Boulevard (US-1)','Brickell Avenue','Flagler Street','Coral Way (SW 22nd St)','NW 2nd Avenue (Wynwood)','Le Jeune Road'],
      landmarks: ['Miami-Dade County Courthouse','Wilkie D. Ferguson Jr. U.S. Courthouse','Government Center Metrorail','Bayfront Park','PortMiami','Vizcaya Museum and Gardens','Adrienne Arsht Center','Perez Art Museum Miami'],
      courthouses: ['Miami-Dade County Courthouse','Richard E. Gerstein Justice Building','U.S. District Court SDFL (Wilkie D. Ferguson Jr. Courthouse)'],
      hospitals: ['Jackson Memorial Hospital','UHealth Tower','Mount Sinai Medical Center (Miami Beach)','Baptist Hospital of Miami','Nicklaus Children\'s Hospital'],
      universities: ['University of Miami','Florida International University','Miami Dade College—Wolfson'],
      altMeetups: ['Brickell City Centre atrium','Museum Park promenade','Coconut Grove Barnacle gate']
    },
  };

  return seeds[slug] ?? { neighborhoods: [], streets: [], landmarks: [], courthouses: [], hospitals: [], universities: [], altMeetups: [] };
}

// Centralized internal link mapping to your real service pages
function internalLinks(slug: string) {
  const hubs = {
    notaryHub: '/services/mobile-notary',
    apostilleHub: '/services/apostille-services',
    translationHub: '/services/translation-services'
  };
  const map: Record<string, any> = {
    'manhattan': { notary: '/services/mobile-notary/manhattan' },
    'brooklyn': { notary: '/services/mobile-notary/brooklyn' },
    'queens': { notary: '/services/mobile-notary/queens' },
    'bronx': { notary: '/services/mobile-notary/bronx' },
    'staten-island': { notary: '/services/mobile-notary/staten-island' },
    'miami': { notary: '/services/mobile-notary/miami' },
    'new-york-city': { notary: '/services/mobile-notary/overview' }
  };
  return { ...hubs, ...(map[slug] || {}) };
}

// Light sibling/nearby linking
function siblingLinks(slug: string) {
  const siblingsByMetro: Record<string, string[]> = {
    'new-york-city': ['manhattan','brooklyn','queens','bronx','staten-island'],
    'manhattan': ['brooklyn','queens','bronx','staten-island'],
    'brooklyn': ['manhattan','queens','bronx','staten-island'],
    'queens': ['manhattan','brooklyn','bronx','staten-island'],
    'bronx': ['manhattan','brooklyn','queens','staten-island'],
    'staten-island': ['manhattan','brooklyn','queens','bronx'],
    'miami': []
  };
  return siblingsByMetro[slug] || [];
}

function mdTemplate({ slug, city, state, meta, seeds, links }: any) {
  const now = new Date().toISOString().slice(0,10);
  const siblings = siblingLinks(slug);
  const siblingMd = siblings.length
    ? `\n## Nearby Service Areas\n${siblings.map((s: string) => `- [${s.replace(/-/g,' ')}](/locations/${s}/)`).join('\n')}\n`
    : '';

  return `---
title: ${city} Mobile Notary, Apostille, and Translation Services
slug: ${slug}
city: ${city}
state: ${state}
metro: ${meta.metro ?? ''}
neighborhoods: ${JSON.stringify(seeds.neighborhoods)}
streets: ${JSON.stringify(seeds.streets)}
landmarks: ${JSON.stringify(seeds.landmarks)}
courthouses: ${JSON.stringify(seeds.courthouses)}
hospitals: ${JSON.stringify(seeds.hospitals)}
universities: ${JSON.stringify(seeds.universities)}
altMeetups: ${JSON.stringify(seeds.altMeetups)}
seo:
  title: ${city} Mobile Notary, Apostille, Translation | Notary911
  description: 24/7 mobile notary, apostille, and certified translation services in ${city}, ${state}. Meet near ${seeds.landmarks.slice(0,2).join(' and ')} or along ${seeds.streets.slice(0,2).join(' / ')}.
  canonical: https://notary911.org/locations/${slug}/
lastReviewed: "${now}"
notary: ${links.notary || links.notaryHub}
apostille: ${links.apostille || links.apostilleHub}
translation: ${links.translation || links.translationHub}
siblings: ${JSON.stringify(siblings)}
---

# Mobile Notary, Apostille, and Translation in ${city}, ${state}

We serve ${seeds.neighborhoods.slice(0,6).join(', ')} and nearby areas. Preferred meetups include ${seeds.altMeetups.slice(0,2).join(' or ')}.

## Quick Links
- **Mobile Notary in ${city}** → ${links.notary || links.notaryHub}
- **Apostille Services** → ${links.apostille || links.apostilleHub}
- **Certified Translation** → ${links.translation || links.translationHub}

## Mobile Notary in ${city}
- Same-day availability across ${seeds.neighborhoods.slice(0,8).join(', ')}.
- Meet along ${seeds.streets.slice(0,3).join(', ')} or at ${seeds.altMeetups.slice(0,1)}.

## Apostille Services
- ${state || 'State'} and federal apostilles with secure courier to agencies near ${seeds.landmarks.slice(0,2).join(' and ')}.

## Certified Translation
- Legal, academic, vital records, corporate. Notarized on request.

## Where We Meet
- Landmarks: ${seeds.landmarks.slice(0,5).join(', ')}.
- Courthouses: ${seeds.courthouses.slice(0,3).join(', ')}.
- Hospitals: ${seeds.hospitals.slice(0,4).join(', ')}.
- Universities: ${seeds.universities.slice(0,3).join(', ')}.

> Call **+1-646-350-2807** or request a quote online.

${siblingMd}
<!-- JSON-LD -->
<script type="application/ld+json">
${JSON.stringify({
  "@context":"https://schema.org",
  "@type":"LocalBusiness",
  "name":"Notary911",
  "url":`https://notary911.org/locations/${slug}/`,
  "areaServed":city,
  "telephone":"+1-646-350-2807",
  "address":{"@type":"PostalAddress","addressLocality":city,"addressRegion":state,"addressCountry":"US"},
  "sameAs":[
    `https://notary911.org${(links.notary || links.notaryHub)}`,
    `https://notary911.org${(links.apostille || links.apostilleHub)}`,
    `https://notary911.org${(links.translation || links.translationHub)}`
  ],
  "department":[
    {"@type":"ProfessionalService","name":"Mobile Notary"},
    {"@type":"ProfessionalService","name":"Apostille"},
    {"@type":"ProfessionalService","name":"Translation"}
  ]
}, null, 2)}
</script>
`;
}

async function main() {
  if (!fs.existsSync(ROOT)) fs.mkdirSync(ROOT, { recursive: true });
  
  // Since there are no /locations/ URLs in the sitemap yet, we'll create them manually
  // based on the existing service structure
  const slugs = ['manhattan', 'brooklyn', 'queens', 'bronx', 'staten-island', 'miami', 'new-york-city'];

  if (!slugs.length) {
    console.error('No location slugs defined. Please add location pages to sitemap and retry.');
    process.exit(1);
  }

  for (const slug of slugs) {
    const meta = inferCityState(slug);
    const seeds = localizedSeeds(slug);
    const links = internalLinks(slug);
    const md = mdTemplate({ slug, city: meta.city, state: meta.state, meta, seeds, links });
    const file = path.join(ROOT, `${slug}.md`);
    fs.writeFileSync(file, md, 'utf8');
    console.log('Created', file);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
