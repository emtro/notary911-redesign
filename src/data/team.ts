export type TeamRole = 'Leadership' | 'Notary' | 'Courier';

export interface TeamMember {
  slug: string;
  name: string;
  title: string;
  position: string;
  role: TeamRole;
  description: string;
  photo?: string; // Path under /public, e.g. /images/team/slug.jpg
  details?: string; // Long-form bio/details shown on the Details page
}

// Helper to generate URL-safe slugs if needed when adding new members
const toSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

// Data mirrored from the legacy site Team section
// Photos are optional. Place images at /public/images/team/{slug}.jpg or .png if available
export const teamMembers: TeamMember[] = [
  {
    slug: 'tariq-k-george',
    name: 'Tariq K. George',
    title: 'Notary Public',
    position: 'CEO and Chief Experience Officer',
    role: 'Leadership',
    description:
      'Tariq leads our organization with a focus on exceptional client experiences and operational excellence across all service areas.',
    photo: '/images/Tariq-K-George.jpg',
    details: `Notary Public State of New York
Registration # 01GE0001572
valid from 02/15/2023 until 02/15/2027
Qualified in Kings County
A certificate filed in New York County
Errors & Omissions Insurance: New York: $25,000 coverage
Background checks: National Notary Association

Notary Public State of New Jersey
Registration # 0050179236 Expiration 02/12/2026`
  },
  {
    slug: 'ronell-s-kirkley',
    name: 'Ronell S. Kirkley',
    title: 'Notary Public',
    position: 'VP of Operations, Principal',
    role: 'Leadership',
    description:
      'Ronell brings extensive experience in operations management and ensures our services meet the highest standards of professionalism and reliability.',
    photo: '/images/Ronell-Kirkley.jpg',
    details: `
Notary Public, State of Florida
Notary ID: 1551892
Commission: HH 601413, Exp. 10/8/2028
Bond: $7.500

Notary Public, State of New York
Registration # 01KI0000649
valid from 02/03/2022 until 02/03/2027
Qualified in: State of New York (Kings County)
A certificate was filed in New York and Queens Counties
Errors & Omissions Insurance: New York: $50,000 coverage
Background checks: National Notary Association

Notary Public, State of New Jersey
Registration: 50049176, Exp. 11/07/2026`
  },
  {
    slug: 'marcin-t-kirkley',
    name: 'Marcin T. Kirkley',
    title: 'Notary Public',
    position: 'VP of Information Systems, Principal',
    role: 'Leadership',
    description:
      'Marcin oversees our technology infrastructure and digital processes, ensuring seamless service delivery and client communication.',
    photo: '/images/Marcin-Kirkley.jpg',
    details: `Notary Public State of New York
Registration #01TR0001619
valid from 02/16/2023 until 02/16/2027
Qualified in New York County
A certificate filed in Kings and Queens Counties
Errors & Omissions Insurance: New York: $50,000 coverage
Background checks: National Notary Association

Notary Public State of New Jersey
Registration # 0050203461 Exp. 03/07/2026`
  },
    {
    slug: 'ivan-guan',
    name: 'Ivan Guan',
    title: 'Notary Public',
    position: 'Associate/Independent contractor',
    role: 'Notary',
    description:
      'Ivan provides professional notary services with attention to detail and commitment to client satisfaction.',
    photo: '/images/Ivan-guan.jpg',
    details: `Notary Public State of New York
Registration #01GU0018724
valid from 12/15/2023 until 12/15/2027
Qualified in Queens County
A certificate filed in New York and Kings Counties
Errors & Omissions Insurance: New York: $50,000 coverage

Notary Public State of New Jersey
Commission ID #0050203471
valid from 10/03/2022 until 10/03/2027`
  },
  {
    slug: 'steven-hernandez',
    name: 'Steven Hernandez',
    title: 'Notary Public',
    position: 'Associate/Independent contractor',
    role: 'Notary',
    description:
      'Steven delivers reliable notary services with professionalism and expertise in various document types and requirements.',
    photo: '/images/Steven-Hernandez.jpeg',
    details: `Notary Public, State of New York
Registration #01HE0039383
valid from 07/14/2025 until 07/14/2029
Qualified in Queens County
A certificate filed in New York and Kings Counties
Errors & Omissions Insurance: New York: $50,000 coverage`
  },
  {
    slug: 'kaley-mendoza',
    name: 'Kaley Mendoza',
    title: 'Courier',
    position: 'Courier Services',
    role: 'Courier',
    description:
      'Kaley provides reliable courier services for document delivery and pickup throughout New York and Miami, ensuring timely and secure handling of important documents.',
    photo: '/images/Kaley-Mendoza.jpg',
    details: `Courier Services
Service Areas: New York | Miami
Specializing in secure document delivery and pickup services for notary and apostille processes.`
  },
  ];

export const getTeamMemberBySlug = (slug: string) =>
  teamMembers.find((m) => m.slug === slug);

export const getTeamMemberByName = (name: string) =>
  teamMembers.find((m) => m.name.toLowerCase() === name.toLowerCase());


