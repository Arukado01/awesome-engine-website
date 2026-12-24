import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { locales } from '../../src/i18n/locales';
import { updates } from '../../src/data/updates';

// The home page shows the newest entry of the history first.
const latest = updates[0];
const commits = [
  '5833f9c',
  'e0412a8',
  '8c45be5',
  '963d454',
  'df69bfd',
  '50c8b55',
  '45d887d',
  'e94a21d',
  'dc0657d',
  'c72c82c',
  '6f33644',
  '1f58c8c',
  '0977f7a',
  '72e4030',
  'b398853',
  'a71ef14',
  'ae658fd',
  'b4b6218',
  '530bd0a',
  'e8174a8',
  '94783ce',
  'bbecd87',
  '170426a',
  '499ac2b',
  '1c31f5f',
  '6e26ff8',
  '3eb18c7',
  '95fb772',
  'e284aeb',
  '8f8f85d',
  '6c279a0',
  'feaad82',
  '8fa6474',
  '93da0b5',
  '84248bc',
  '39b6188',
  'b062275',
  '0f14e83',
  'f36a64b',
  '22588a7',
  '75bfd4d',
  '2d31eae',
  'da70b94',
  '77e5db7',
  'e6c3408',
  '56e9873',
  '3c8fc96',
  'd431fc4',
  '09f90a8',
  'ed64a93',
  '88783ce',
  '2a32bc0',
  '2162083',
  '59a698e',
  'a6897c0',
  'edef05a',
  '253f008',
  '54a3b87',
  'f35b618',
  'a899861',
  'f4d0a4d',
  '5bf7820',
  'e17adf6',
  '1a2ea6b',
  '3ebe042',
  'a55a0b4',
  'c19b63e',
  'a07ce9c',
  '843ff80',
  '65591e5',
  '18938c9',
  'b4e10b1',
  'd002855',
  '3ef17b1',
  '755d6ef',
  'fc1a6b8',
  '69c5211',
  'd0320d8',
  'c5e1c5b',
  '3cfed74',
  '3a7505d',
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
    await expect(page.locator('.docs-version')).toContainText('e0412a8');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
      true,
    );
  });
}
