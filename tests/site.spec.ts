import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pages = ['./', './kit/', './privacy/', './404.html'];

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
      .poll(() => page.locator('img').evaluateAll((all) => all.every((img) => (img as HTMLImageElement).naturalWidth > 0)))
      .toBe(true);
    const spare = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(spare).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`${url} is accessible in ${theme} colours`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      await page.goto(url);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });
  }
}

test('every link inside the site leads somewhere', async ({ page, request }) => {
  const found = new Set<string>();
  for (const url of pages) {
    await page.goto(url);
    const links = await page.locator('a[href]').evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
    links.filter((href) => href.startsWith('http://localhost')).forEach((href) => found.add(href));
  }
  expect(found.size).toBeGreaterThan(8);
  for (const href of found) {
    const [address, id] = href.split('#');
    const response = await request.get(address);
    expect(response.status(), href).toBe(200);
    if (id) expect(await response.text(), href).toContain(`id="${id}"`);
  }
});

test('the milestone repaints when a place is picked', async ({ page }) => {
  await page.goto('./');
  const stone = page.locator('.reading');
  await expect(stone).toContainText('Chandratal');
  await page.getByRole('button', { name: /^Varanasi/ }).click();
  await expect(stone).toContainText('वाराणसी');
  await expect(stone).toContainText('739');
  await expect(stone).toContainText('east of Jaipur');
  await expect(page.getByRole('button', { name: /^Varanasi/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-place][aria-pressed=true]')).toHaveCount(1);
  await expect.poll(() => page.locator('.route').getAttribute('x2')).toBe('722');
});

test('day and night colours switch, and are remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('./');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'day');
  await page.getByRole('button', { name: 'Switch to night colours' }).click();
  await expect(html).toHaveAttribute('data-theme', 'night');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'night');
  await expect(page.getByRole('button', { name: 'Switch to day colours' })).toBeVisible();
});

test('the contact form opens WhatsApp with the message ready', async ({ page, context }) => {
  await context.route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp' }));
  await page.goto('./');
  await page.getByRole('link', { name: 'Work together' }).click();
  await expect(page.getByRole('radio', { name: 'Work together' })).toBeChecked();
  await page.getByLabel('Your name').fill('Asha & Co');
  await page.getByLabel('Your message').fill('A film about Spiti?');
  const popup = context.waitForEvent('page');
  await page.getByRole('button', { name: 'Send on WhatsApp' }).click();
  const url = new URL((await popup).url());
  expect(url.origin + url.pathname).toBe('https://wa.me/919621217333');
  expect(url.searchParams.get('text')).toBe(
    'Hi Krish! I’m Asha & Co. I’d like to talk about working together. A film about Spiti?',
  );
});

test('the contact form asks for a message when there is nothing to send', async ({ page, context }) => {
  await page.goto('./#contact');
  await page.getByRole('radio', { name: 'Something else' }).check();
  await page.getByRole('button', { name: 'Send on WhatsApp' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByLabel('Your message')).toBeFocused();
  expect(context.pages()).toHaveLength(1);
  await page.getByLabel('Your message').fill('Hello');
  await expect(page.getByRole('alert')).toBeHidden();
});

test('the contact form still works without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  await context.route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp' }));
  const page = await context.newPage();
  await page.goto(`${baseURL}#contact`);
  await page.getByLabel('Your message').fill('Hello Krish');
  await page.getByRole('button', { name: 'Send on WhatsApp' }).press('Enter');
  await page.waitForURL('https://wa.me/**');
  expect(new URL(page.url()).search).toBe('?text=Hello+Krish');
  await context.close();
});

test('the road marker follows the section on screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  const nav = page.getByRole('navigation', { name: 'Sections' });
  for (const name of ['Trips', 'Contact', 'Story']) {
    await nav.getByRole('link', { name }).click();
    await expect(nav.getByRole('link', { name })).toHaveAttribute('aria-current', 'true');
    await expect(nav.locator('[aria-current]')).toHaveCount(1);
  }
});

test('the contact card and portrait download', async ({ request }) => {
  const card = await (await request.get('./krish-yadav.vcf')).text();
  expect(card).toMatch(/^BEGIN:VCARD\r\n[\s\S]*FN:Krish Yadav\r\n[\s\S]*TEL[^:]*:\+919621217333\r\n[\s\S]*END:VCARD\r\n$/);
  expect((await request.get('./press/krish-yadav.jpg')).headers()['content-type']).toBe('image/jpeg');
});

test('a bio copies from the media kit', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./kit/');
  await page.getByRole('button', { name: 'Copy the short bio' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^Krish Yadav is a travel content creator/);
});

test('search engines and link previews get what they need', async ({ page, request }) => {
  await page.goto('./');
  const schema = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(schema.mainEntity.name).toBe('Krish Yadav');
  for (const file of ['og.png', 'sitemap.xml', 'robots.txt', 'favicon.ico', 'favicon.svg', 'apple-touch-icon.png']) {
    expect((await request.get(`./${file}`)).status(), file).toBe(200);
  }
});
