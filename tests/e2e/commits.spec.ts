import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { locales } from '../../src/i18n/locales';
import { updates } from '../../src/data/updates';

// The home page shows the newest entry of the history first.
const latest = updates[0];
const commits = [
  '965b5eb',
  '9d63e66',
  '96e0ea9',
  'bf09cae',
  '6f7dcbd',
  '7d9e89b',
  '06aaa22',
  '4d12ffd',
  'c69a7b9',
  '2009570',
  '6b3dcfb',
  '8440bbd',
  '2fc6d20',
  'eb92562',
  '2438745',
  '840273f',
  '2f171c2',
  '5a2ed65',
  '09fd15f',
  '849f9e4',
  'c30d76f',
  '153b055',
  '20df740',
  '1a65f0e',
  '05cfa50',
  '772023e',
  'cb340e5',
  '879e54f',
  'e8a7878',
  'c2d79b4',
  '9574bb7',
  'a3effc8',
  '23ada7d',
  '28fd54e',
  '62e6859',
  'ae72701',
  'ef5c5e1',
  '00a3673',
  '1e35f09',
  'fc1c5cf',
  'ca3ed76',
  '90c8a77',
  '341e902',
  '313e51f',
  '090eb75',
  '0f624a5',
  '8e154d6',
  'ecd809f',
  'a29eb43',
  'bd1f559',
  'ac217de',
  'fe8c39f',
  'b5fcd22',
  'f3b069b',
  '6ce7d39',
  'ab3182f',
  'e6230df',
  'a97fb12',
  '21141fa',
  'b6c7353',
  '4cbeb5c',
  'd7e0762',
  '4f8f5f7',
  'e169504',
  '6f373cb',
  '9ba9246',
  '413775e',
  'c243727',
  '20d7bf4',
  'd35eaad',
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
    await expect(page.locator('[id="6f373cb"] h2')).toHaveText(
      catalog['Runner y Bounce integran los gestores'],
    );
    await page.locator('#update-search').fill('6f373cb');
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
    await expect(page.locator('.docs-version')).toContainText('9d63e66');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}
