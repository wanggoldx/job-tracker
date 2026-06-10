import dotenv from 'dotenv';
import puppeteer from 'puppeteer';
import type { Browser, Page } from 'puppeteer-core';
import * as cheerio from 'cheerio';

let browser: Browser | null = null;

async function getBrowser(): Promise<Browser> {
  if (!browser || !browser.connected) {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
  }
  return browser;
}

export async function importFromUrl(url: string) {
  const b = await getBrowser();
  const page: Page = await b.newPage();

  try {
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

    if (isPolyuUrl(url)) {
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });

      const needsLogin = await page.evaluate('document.title.includes("Login")');
      if (needsLogin) {
        await loginPolyu(page);
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
      }
    } else {
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 15000 });
    }

    const html = await page.content();
    const $ = cheerio.load(html);

    let title: string, company: string, position: string, location: string;

    if (isPolyuUrl(url)) {
      title = extractPolyuTitle($);
      company = extractPolyuCompany($);
      position = extractPolyuPosition($);
      location = extractPolyuLocation($);
    } else {
      title = extractTitle($);
      company = extractCompany($);
      position = extractPosition($);
      location = extractLocation($);
    }

    return { title, company, position, location, url };
  } finally {
    await page.close();
  }
}

function isPolyuUrl(url: string): boolean {
  return url.includes('polyu.edu.hk');
}

async function loginPolyu(page: Page) {
  dotenv.config({ override: true });

  const username = process.env.POLYU_USERNAME;
  const password = process.env.POLYU_PASSWORD;

  if (!username || !password) {
    throw new Error('PolyU credentials not configured in .env');
  }

  await page.goto('https://jobboard-sao.polyu.edu.hk/login', {
    waitUntil: 'networkidle2',
    timeout: 15000,
  });

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 15000 }),
    page.click('a[href*="saml2/sso-redirect"]'),
  ]);

  await page.waitForSelector('#userNameInput', { timeout: 10000 });
  await page.type('#userNameInput', username);
  await page.type('#passwordInput', password);

  await Promise.all([
    page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 15000 }),
    page.click('#submitButton'),
  ]);
}

// === PolyU-specific extractors ===

function extractPolyuTitle($: cheerio.CheerioAPI): string {
  const title = $('p.text-xl.font-bold').first().text().trim();
  if (title) return title;

  return $('title').text().trim() || 'Untitled Position';
}

function extractPolyuCompany($: cheerio.CheerioAPI): string {
  const company = $('p.text-base.font-light').first().text().trim();
  if (company) return company;

  return 'Unknown Company';
}

function extractPolyuPosition($: cheerio.CheerioAPI): string {
  const detailArea = $('.col-span-5, [class*="col-span-5"]').text();
  const refMatch = detailArea.match(/Ref\.\s*No\.\s*:\s*(JN\d+)/);
  const refNo = refMatch ? refMatch[1] : '';

  const bodyText = $('body').text();
  const typeMatch = bodyText.match(/(Graduate|Part-time|Temporary|Internship) Position/);
  const jobType = typeMatch ? typeMatch[1] + ' Position' : '';

  return [jobType, refNo ? `Ref: ${refNo}` : ''].filter(Boolean).join(' | ');
}

function extractPolyuLocation($: cheerio.CheerioAPI): string {
  let location = '';
  $('div.inline-flex.items-center').each((_, el) => {
    const text = $(el).text().trim();
    if (/^(Hong Kong|Remote|On-site|Kowloon|New Territories)/i.test(text) && !location) {
      location = text;
    }
  });
  if (location) return location;

  const detailArea = $('.col-span-5, [class*="col-span-5"]').text();
  const locationMatch = detailArea.match(/(\d+)\s+Vacancy\s+(.+)/);
  if (locationMatch) return locationMatch[2].trim();

  return '';
}

// === Generic extractors ===

function extractTitle($: cheerio.CheerioAPI): string {
  const jobTitle = $('[data-automation="job-detail-title"]').text().trim();
  if (jobTitle) return jobTitle;

  const ogTitle = $('meta[property="og:title"]').attr('content');
  if (ogTitle) return ogTitle.trim();

  const titleTag = $('title').text().trim();
  if (titleTag) return titleTag;

  const h1 = $('h1').first().text().trim();
  return h1 || 'Untitled Position';
}

function extractCompany($: cheerio.CheerioAPI): string {
  const advertiserName = $('[data-automation="advertiser-name"]').text().trim();
  if (advertiserName) return advertiserName;

  const jsonLd = extractJsonLd($);
  if (jsonLd?.hiringOrganization?.name) return jsonLd.hiringOrganization.name;

  const ogSiteName = $('meta[property="og:site_name"]').attr('content');
  if (ogSiteName) return ogSiteName.trim();

  const metaCompany = $('meta[name="company"]').attr('content')
    || $('meta[property="article:author"]').attr('content');
  if (metaCompany) return metaCompany.trim();

  return 'Unknown Company';
}

function extractPosition($: cheerio.CheerioAPI): string {
  const jobClassifications = $('[data-automation="job-detail-classifications"]').text().trim();
  if (jobClassifications) return jobClassifications;

  const jsonLd = extractJsonLd($);
  if (jsonLd?.employmentType) return jsonLd.employmentType;

  const workType = $('[data-automation="job-detail-work-type"]').text().trim();
  if (workType) return workType;

  return '';
}

function extractLocation($: cheerio.CheerioAPI): string {
  const jobLocation = $('[data-automation="job-detail-location"]').text().trim();
  if (jobLocation) return jobLocation;

  const jsonLd = extractJsonLd($);
  if (jsonLd?.jobLocation?.address) {
    const addr = jsonLd.jobLocation.address;
    const parts = [addr.addressLocality, addr.addressRegion, addr.addressCountry].filter(Boolean);
    if (parts.length) return parts.join(', ');
  }

  const metaLocation = $('meta[name="location"]').attr('content');
  if (metaLocation) return metaLocation.trim();

  return '';
}

function extractJsonLd($: cheerio.CheerioAPI): Record<string, any> | null {
  let result: Record<string, any> | null = null;

  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const data = JSON.parse($(el).html() || '');
      const jobPostings = data['@type'] === 'JobPosting' ? [data] : data['@graph']?.filter((item: any) => item['@type'] === 'JobPosting') || [];
      if (jobPostings.length > 0 && !result) {
        result = jobPostings[0];
      }
    } catch {}
  });

  return result;
}

export async function closeBrowser() {
  if (browser) {
    await browser.close();
    browser = null;
  }
}
