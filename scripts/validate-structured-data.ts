import fs from 'fs';
import path from 'path';

type JsonLd = Record<string, any> | Record<string, any>[];

const DIST_DIR = path.resolve('dist');

function walkHtmlFiles(dir: string, files: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtmlFiles(full, files);
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(full);
  }
  return files;
}

function extractJsonLd(html: string): JsonLd[] {
  const scripts = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const blocks: JsonLd[] = [];
  for (const m of scripts) {
    const raw = m[1].trim();
    try {
      const parsed = JSON.parse(raw);
      blocks.push(parsed);
    } catch {
      // ignore invalid JSON-LD blocks
    }
  }
  return blocks;
}

function isAbsoluteUrl(u: string | undefined): boolean {
  return !!u && /^(https?:)?\/\//i.test(u);
}

function ensureArray<T>(val: T | T[] | undefined): T[] {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

function validateLocalBusiness(data: any): string[] {
  const errors: string[] = [];
  if (!data['@type'] || !/^(LocalBusiness|Notary)$/i.test(data['@type'])) return errors;
  if (!isAbsoluteUrl(data['url'])) errors.push('LocalBusiness.url must be absolute');
  if (!data['name']) errors.push('LocalBusiness.name is required');
  if (!data['address']) errors.push('LocalBusiness.address is required');
  if (!data['telephone']) errors.push('LocalBusiness.telephone is required');
  if (!data['openingHoursSpecification']) errors.push('LocalBusiness.openingHoursSpecification is required');
  if (!data['priceRange']) errors.push('LocalBusiness.priceRange recommended');
  if (data['logo'] && typeof data['logo'] === 'string' && !isAbsoluteUrl(data['logo'])) errors.push('LocalBusiness.logo must be absolute');
  if (data['image'] && typeof data['image'] === 'string' && !isAbsoluteUrl(data['image'])) errors.push('LocalBusiness.image must be absolute');
  return errors;
}

function validateService(data: any): string[] {
  const errors: string[] = [];
  if (data['@type'] !== 'Service') return errors;
  if (!data['name']) errors.push('Service.name is required');
  if (!data['description']) errors.push('Service.description is required');
  if (!data['serviceType']) errors.push('Service.serviceType recommended');
  if (!data['url'] || !isAbsoluteUrl(data['url'])) errors.push('Service.url must be absolute');
  const offers = data['offers'];
  if (!offers) errors.push('Service.offers recommended with priceCurrency and price or priceSpecification');
  else {
    if (offers['price'] && !offers['priceCurrency']) errors.push('Service.offers.priceCurrency required when price present');
  }
  return errors;
}

function validateFAQPage(data: any): string[] {
  const errors: string[] = [];
  if (data['@type'] !== 'FAQPage') return errors;
  const main = ensureArray<any>(data['mainEntity']);
  if (!main.length) errors.push('FAQPage.mainEntity (questions) is required');
  for (const q of main) {
    if (q['@type'] !== 'Question') errors.push('FAQPage.mainEntity items must be Question');
    if (!q['name']) errors.push('FAQPage Question.name is required');
    const ans = q['acceptedAnswer'];
    if (!ans || ans['@type'] !== 'Answer' || !ans['text']) errors.push('FAQPage acceptedAnswer.text is required');
  }
  return errors;
}

function validateBreadcrumbList(data: any): string[] {
  const errors: string[] = [];
  if (data['@type'] !== 'BreadcrumbList') return errors;
  const items = ensureArray<any>(data['itemListElement']);
  if (!items.length) errors.push('BreadcrumbList.itemListElement required');
  let pos = 1;
  for (const it of items) {
    if (it['@type'] !== 'ListItem') errors.push('BreadcrumbList.itemListElement items must be ListItem');
    if (typeof it['position'] !== 'number' && it['position'] !== pos) errors.push('BreadcrumbList.position should be sequential numbers');
    const item = it['item'];
    if (!item) errors.push('BreadcrumbList.item must include item URL');
    const url = typeof item === 'string' ? item : (item['@id'] || item['id'] || item['url']);
    if (!url) errors.push('BreadcrumbList.item must include item URL');
    if (url && !isAbsoluteUrl(url)) errors.push('BreadcrumbList.item URL must be absolute');
    pos += 1;
  }
  return errors;
}

function validateBlogPosting(data: any): string[] {
  const errors: string[] = [];
  if (data['@type'] !== 'BlogPosting' && data['@type'] !== 'Article') return errors;
  if (!data['headline']) errors.push('BlogPosting.headline is required');
  if (!data['datePublished']) errors.push('BlogPosting.datePublished is required');
  if (!data['author'] || !(data['author'].name || (Array.isArray(data['author']) && data['author'][0]?.name))) errors.push('BlogPosting.author.name is required');
  if (!data['image']) errors.push('BlogPosting.image recommended');
  else if (typeof data['image'] === 'string' && !isAbsoluteUrl(data['image'])) errors.push('BlogPosting.image must be absolute');
  return errors;
}

function validateBlock(block: any): string[] {
  const arr = ensureArray<any>(block);
  const errors: string[] = [];
  for (const data of arr) {
    errors.push(
      ...validateLocalBusiness(data),
      ...validateService(data),
      ...validateFAQPage(data),
      ...validateBreadcrumbList(data),
      ...validateBlogPosting(data)
    );
  }
  return errors;
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('dist/ not found. Build first.');
    process.exit(1);
  }
  const files = walkHtmlFiles(DIST_DIR);
  const problems: { file: string; message: string }[] = [];
  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    const blocks = extractJsonLd(html);
    for (const block of blocks) {
      const errs = validateBlock(block);
      for (const e of errs) problems.push({ file, message: e });
    }
  }

  if (problems.length) {
    console.error('\nStructured data validation warnings/errors:');
    for (const p of problems) {
      console.error(`- ${path.relative(process.cwd(), p.file)}: ${p.message}`);
    }
    // Non-fatal by default; change to exit(1) to fail CI
    process.exitCode = 0;
  } else {
    console.log('Structured data looks good.');
  }
}

main();


