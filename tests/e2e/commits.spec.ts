import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { locales } from '../../src/i18n/locales';
import { updates } from '../../src/data/updates';

// The home page shows the newest entry of the history first.
const latest = updates[0];
const commits = [
  '5a9adff',
  '434653c',
  '89aa453',
  'ddb00d9',
  '8ac7a43',
  '15de35c',
  '3e99d7a',
  '387b4a1',
  '021ee11',
  'ae3934d',
  'a36c81d',
  'c3a3dc0',
  'd8151a4',
  'e51bae0',
  'f9d4247',
  '7913f09',
  '633123d',
  'b5cfc7b',
  '6f5596d',
  'e3fff05',
  '7ab5258',
  '210e0df',
  'bff21dc',
  '1c3e68b',
  '09b7501',
  '8309433',
  '61789e2',
  'de76d9d',
  'd39dc66',
  'befc778',
  'f42697f',
  '779b793',
  'ee8ce56',
  '37a6042',
  '2e2c71b',
  '1a62d78',
  '80ef629',
  '29feffc',
  '348875a',
  'e599da5',
  '4749c97',
  '82cdbf6',
  'b48a31c',
  '5ad8bc2',
  '5122dca',
  '522cb1a',
  '1b383fc',
  'ddcc611',
  '4228690',
  'a706f69',
  'ef73821',
  'eab6f07',
  '9a046dd',
  '2c5dd82',
  '8fd0a90',
  '93648c2',
  '3218f8e',
  '98a9eb0',
  'c32ea3f',
  '827a95e',
  '19ae809',
  'dfb1996',
  '33f26b4',
  'ee35b34',
  '0e9bfc4',
  'cc53638',
  'cb087ee',
  '3e466f0',
  '70f60be',
  '65768aa',
  '4c9f0f7',
  'e784968',
  'ff8af10',
  'c36298a',
  '26edc53',
  '6a0cab8',
  '59ebc89',
  'e49ff54',
  '369d38f',
  '84d5119',
  '19264a1',
  'f0e88ed',
  '8e733f0',
  '5387503',
  '67f81e3',
  '509f0bf',
  '315669a',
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
    await expect(page.locator('#f0e88ed h2')).toHaveText(
      catalog['Runner y Bounce integran los gestores'],
    );
    await page.locator('#update-search').fill('f0e88ed');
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
    await expect(page.locator('.docs-version')).toContainText('5a9adff');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}
