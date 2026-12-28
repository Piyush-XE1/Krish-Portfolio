import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pages = ['./', './privacy/', './404.html'];

/** Collects anything that goes wrong in the background while a page is used. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('response', (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));
  return problems;
}

for (const url of pages) {
  test(`${url} loads cleanly and fits the screen`, async ({ page }) => {
    const problems = watch(page);
    await page.goto(url);
    await expect(page.locator('h1')).toHaveCount(1);
    // Scroll through, so lazy photos load too.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) {
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise((done) => setTimeout(done, 40));
      }
    });
    await expect
      .poll(() =>
        page.locator('img:not([data-big])').evaluateAll((all) => all.every((img) => (img as HTMLImageElement).naturalWidth > 0)),
      )
      .toBe(true);
    const spare = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(spare).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });

  test(`${url} is accessible`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
  });
}

test('every link inside the site leads somewhere', async ({ page, request }) => {
  const found = new Set<string>();
  for (const url of pages) {
    await page.goto(url);
    const links = await page.locator('a[href]').evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
    links.filter((href) => href.startsWith('http://localhost')).forEach((href) => found.add(href));
  }
  expect(found.size).toBeGreaterThan(5);
  for (const href of found) {
    const [address, id] = href.split('#');
    const response = await request.get(address);
    expect(response.status(), href).toBe(200);
    if (id) expect(await response.text(), href).toContain(`id="${id}"`);
  }
});

test('no word in the colour chart is cut off, down to small phones', async ({ page }) => {
  for (const width of [320, 360, 390, 768, 1152, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('./');
    const cut = await page
      .locator('.chart span')
      .evaluateAll((all) => all.filter((s) => s.scrollWidth > s.clientWidth || s.scrollHeight > s.clientHeight).map((s) => s.textContent));
    expect(cut, `${width}px`).toEqual([]);
  }
});

test('photos open large, step through and close', async ({ page }) => {
  await page.goto('./');
  const links = page.locator('[data-photo]');
  const count = await links.count();
  expect(count).toBeGreaterThan(0);
  await links.first().click();
  const viewer = page.getByRole('dialog', { name: 'Photo' });
  await expect(viewer).toBeVisible();
  const big = viewer.locator('[data-big]');
  await expect.poll(() => big.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  if (count > 1) {
    const before = await big.getAttribute('src');
    await viewer.getByRole('button', { name: 'Next' }).click();
    await expect(big).not.toHaveAttribute('src', before!);
    await page.keyboard.press('ArrowLeft');
    await expect(big).toHaveAttribute('src', before!);
  }
  await page.keyboard.press('Escape');
  await expect(viewer).toBeHidden();
  await expect(links.first()).toBeFocused();
});

test('the booking form opens WhatsApp with the details filled in', async ({ page, context }) => {
  await context.route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp' }));
  await page.goto('./#book');
  await expect(page.getByRole('radio', { name: 'Wedding', exact: true })).toBeChecked();
  await page.getByRole('radio', { name: 'Sangeet' }).check();
  await page.getByRole('radio', { name: 'Video', exact: true }).check();
  await page.getByLabel('Date').fill('2030-02-14');
  await page.getByLabel('City or venue').fill('Udaipur');
  await page.getByLabel('Your name').fill('Asha & Rohan');
  await page.getByRole('textbox', { name: 'Anything else' }).fill('About 200 guests.');
  const popup = context.waitForEvent('page');
  await page.getByRole('button', { name: 'Send on WhatsApp' }).click();
  const url = new URL((await popup).url());
  expect(url.origin + url.pathname).toBe('https://wa.me/919621217333');
  expect(url.searchParams.get('text')).toBe(
    'Hi Krish! This is Asha & Rohan.\nI’d like to book a shoot.\n\nShoot: Sangeet\nNeed: Video\nDate: 14 February 2030\nPlace: Udaipur\n\nAbout 200 guests.',
  );
});

test('the booking form leaves out what was not filled in', async ({ page, context }) => {
  await context.route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp' }));
  await page.goto('./#book');
  const popup = context.waitForEvent('page');
  await page.getByRole('button', { name: 'Send on WhatsApp' }).click();
  expect(new URL((await popup).url()).searchParams.get('text')).toBe(
    'Hi Krish!\nI’d like to book a shoot.\n\nShoot: Wedding\nNeed: Photos and video',
  );
});

test('the booking form still works without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  await context.route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp' }));
  const page = await context.newPage();
  await page.goto(`${baseURL}#book`);
  await expect(page.locator('.chart')).toBeHidden();
  await page.getByRole('textbox', { name: 'Anything else' }).fill('Hello Krish');
  await page.getByRole('button', { name: 'Send on WhatsApp' }).press('Enter');
  await page.waitForURL('https://wa.me/**');
  expect(new URL(page.url()).search).toBe('?text=Hello+Krish');
  await context.close();
});

test('the contact card downloads', async ({ request }) => {
  const card = await (await request.get('./krish-yadav.vcf')).text();
  expect(card).toMatch(/^BEGIN:VCARD\r\n[\s\S]*FN:Krish Yadav\r\n[\s\S]*TEL[^:]*:\+919621217333\r\n[\s\S]*END:VCARD\r\n$/);
});

test('search engines and link previews get what they need', async ({ page, request }) => {
  await page.goto('./');
  const schema = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(schema['@type']).toBe('ProfessionalService');
  expect(schema.name).toBe('Krish Yadav');
  for (const file of ['og.jpg', 'sitemap.xml', 'robots.txt', 'favicon.svg', 'apple-touch-icon.png']) {
    expect((await request.get(`./${file}`)).status(), file).toBe(200);
  }
});
