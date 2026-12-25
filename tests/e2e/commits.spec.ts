import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { locales } from '../../src/i18n/locales';
import { updates } from '../../src/data/updates';

// The home page shows the newest entry of the history first.
const latest = updates[0];
const commits = [
  '517ea41',
  'e2efa3a',
  '4b749e4',
  '8ef7572',
  'efb3344',
  'e0584c6',
  'e596e87',
  'a7b4f79',
  'd5b443a',
  '98ec4a8',
  'e73be4a',
  '419a7b4',
  'cb15321',
  'd4ae75c',
  'ab26163',
  '44d3050',
  'f6a6b87',
  '49137f2',
  '8ad8188',
  'ecfb573',
  '35f5951',
  'eff331d',
  'a024a57',
  '37c98a3',
  '51259f4',
  'd5da96b',
  'f83123c',
  '3f92f96',
  'a71413d',
  '6f632e9',
  '399000b',
  'ea71ca9',
  'b9b9a43',
  'f34fcfe',
  '46cd912',
  '2448094',
  '3d7c8a0',
  'd95339b',
  'b93f028',
  '48316e9',
  '82685fc',
  'bdddbb4',
  '2a72087',
  '41d006f',
  '070876c',
  '3b11b9d',
  'f191676',
  '4e55d25',
  '5f6b795',
  'd5be29b',
  'b60c7fd',
  '15c949c',
  'a78c120',
  'af4b683',
  'f47b8ec',
  '78e44f2',
  'bd212f6',
  'e0f7d57',
  '6f61bff',
  '695bc46',
  '9402292',
  '5c9e6d3',
  '10a852c',
  '5f158d0',
  'ba57cd2',
  '249dcdc',
  '67f0f48',
  'a7016b0',
  '5a4fdf0',
  '3f3c89e',
];
for (const locale of locales) {
  test(`${locale}: los nuevos sistemas, commits y guías están disponibles en móvil`, async ({
    page,
  }) => {
    const prefix = locale === 'es' ? '' : `/${locale}`;
    const catalog = JSON.parse(readFileSync(`src/i18n/catalogs/${locale}.json`, 'utf8')) as Record<
      string,
      string
    >;
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`${prefix}/`);
    await expect(page.locator('.latest-update').first()).toContainText(latest.id);
    await expect(page.locator('.latest-update').first().locator('h3')).toHaveText(
      catalog[latest.title],
    );
    await page.goto(`${prefix}/motor/`);
    await expect(page.locator('.system-row')).toHaveCount(16);
    await expect(page.locator('.system-row').last().locator('.system-number')).toHaveText('16');
    await expect(page.locator('.system-row h3')).toContainText([
      catalog['Animación de sprites'],
      catalog['Colisiones 2D'],
      catalog['Partículas y ráfagas'],
      catalog['Tiempo y pausa'],
      catalog['Ventana y pantalla'],
      catalog['Personajes 2D'],
      catalog['Niveles como documentos'],
      catalog['Proyectos propios'],
      catalog['Editor y CharacterLab'],
      catalog['Red opcional'],
    ]);
    await expect(page.locator('.manager-grid')).toContainText('Animation');
    await expect(page.locator('.manager-grid')).toContainText('Collision');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
    await page.goto(`${prefix}/evolucion/`);
    for (const id of commits) {
      await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
      await expect(page.locator(`[id="${id}"] a[href*="/commit/"]`)).toHaveAttribute(
        'href',
        new RegExp(`/commit/${id}`),
      );
    }
    await expect(page.locator('[id="ba57cd2"] h2')).toHaveText(
      catalog['Runner y Bounce integran los gestores'],
    );
    await page.locator('#update-search').fill('ba57cd2');
    await expect(page.locator('[data-update]:visible')).toHaveCount(1);
    await page.goto(`${prefix}/docs/renderizado/`);
    await expect(page.locator('.docs-article')).toContainText('SpriteAnimator');
    await expect(page.locator('.docs-article')).toContainText('CollisionManager');
    await expect(page.locator('.docs-article')).toContainText('EmitBurst');
    await expect(page.locator('[id="animación-y-colisiones"]')).toHaveCount(1);
    await page.goto(`${prefix}/docs/entrada-audio/`);
    await expect(page.locator('.docs-article')).toContainText('AudioManager::CreateGroup');
    await expect(page.locator('[id="grupos-de-audio"]')).toHaveCount(1);
    await page.goto(`${prefix}/docs/arquitectura/`);
    await expect(page.locator('.docs-article')).toContainText('TimeDomain::Game');
    await expect(page.locator('.docs-version')).toContainText('e2efa3a');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}
