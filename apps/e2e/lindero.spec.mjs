import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';

const AXE = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const SCREENS = [[360, 740], [390, 844], [768, 1024], [844, 390], [1024, 768], [1366, 650], [1440, 900], [1920, 950], [2560, 1300]];

async function scrollThrough(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
}

const setKilometres = (page, value) => page.getByLabel('Kilómetros de borde').fill(String(value));

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

test('la portada dice qué hace Lindero y lleva a sumarse', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Lindero. Que no falte nadie');
  await expect(page.getByRole('heading', { level: 1, name: 'Que no falte nadie' })).toBeVisible();
  await expect(page.locator('#portada').getByRole('link', { name: 'Cuidar un kilómetro' })).toHaveAttribute('href', '#sumate');
});

test('al elegir un animal aparece él y su dato', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Perezoso' }).click();
  await expect(page.getByRole('button', { name: 'Perezoso' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.fact')).toContainText('Sin el árbol de al lado, se queda ahí.');
  await expect(page.locator('.animal.in')).toHaveAttribute('src', 'assets/sloth.webp');
});

test('los años van de 1985 a 2026', async ({ page }) => {
  await page.goto('/');
  const years = page.locator('#years');
  await years.fill('0');
  await expect(page.locator('.year')).toHaveText('1985');
  await years.fill('8');
  await expect(page.locator('.year')).toHaveText('2026');
});

test('cada kilómetro cambia el precio, el botón y quiénes están', async ({ page }) => {
  await page.goto('/');
  await page.locator('#sumate').scrollIntoViewIfNeeded();
  await setKilometres(page, 1);
  await expect(page.locator('.price b')).toHaveText('$ 2.500');
  await expect(page.locator('.group img.in')).toHaveCount(1);
  await setKilometres(page, 60);
  await expect(page.locator('.price b')).toHaveText('$ 150.000');
  await expect(page.getByRole('button', { name: 'Cuidar 60 km' })).toBeVisible();
  await expect(page.locator('.group img.in')).toHaveCount(10);
});

test('al sumarse avisa que es una demostración y no cobra', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Cuidar 12 km' }).click();
  await expect(page.locator('form').getByText('Lindero es una demostración')).toContainText('no te cobramos nada');
});

test('todas las fotos de animales figuran con su autor', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Fuentes y fotos').click();
  await expect(page.locator('#credits a[href*="inaturalist.org/observations/"]')).toHaveCount(11);
});

test('bajo /lindero/ carga entera, sin errores ni imágenes rotas', async ({ page }) => {
  const problems = [];
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && /webgl|shader|program/i.test(m.text()) && !/GPU stall|swiftshader/i.test(m.text()) && problems.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
  await page.goto('/lindero/');
  await scrollThrough(page);
  await page.locator('.rain').scrollIntoViewIfNeeded();
  await expect(page.locator('.rain')).toHaveClass(/live/);
  await page.locator('footer').scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('img').evaluateAll((all) => all.filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src))).toEqual([]);
  expect(problems).toEqual([]);
});

for (const [width, height] of SCREENS) {
  test(`a ${width}x${height} no desborda y lo que se toca mide 44 px o más`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await scrollThrough(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const small = await page.locator('header a, main a, main button, main input, summary').evaluateAll((all) => all
      .filter((e) => e.checkVisibility())
      .map((e) => ({ name: e.ariaLabel || e.textContent.trim() || e.id, box: e.getBoundingClientRect() }))
      .filter(({ box }) => box.width && (box.height < 43.5 || box.width < 43.5))
      .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`));
    expect(small).toEqual([]);
  });
}

test('no tiene fallas de accesibilidad', async ({ page }) => {
  await page.goto('/');
  await scrollThrough(page);
  await page.addScriptTag({ path: AXE });
  const found = await page.evaluate(async () => (await window.axe.run()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`));
  expect(found).toEqual([]);
});

test('la imagen para compartir es una dirección absoluta y existe', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://nahuelmosse.github.io/lindero/assets/og.jpg');
  expect((await page.request.get('/assets/og.jpg')).status()).toBe(200);
});
