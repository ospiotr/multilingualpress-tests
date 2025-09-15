import { expect } from '@playwright/test';

// Canonical list of active module checkbox IDs we care about in tests
export const ACTIVE_MODULE_IDS: string[] = [
  'multilingualpress-module-blocks',
  'multilingualpress-module-alternative_language_title',
  'multilingualpress-module-redirect',
  'multilingualpress-module-trasher',
  'multilingualpress-module-language-manager',
  'multilingualpress-module-language-switcher',
  'multilingualpress-module-toolbar_language_switcher',
  'multilingualpress-module-quick_links',
  'multilingualpress-module-multilingualpress-site-flags',
  'multilingualpress-module-user',
  'multilingualpress-module-original_translation_language',
  'multilingualpress-module-mlp-comments',
  'multilingualpress-module-external-sites',
  'multilingualpress-module-automatic-translation',
];

export async function toggleModuleCheckboxes(page: any, moduleIds: string[], enabled: boolean) {
  for (const id of moduleIds) {
    const box = page.locator(`#${id}`);
    await box.scrollIntoViewIfNeeded();
    if (enabled) {
      await box.check({ force: true });
    } else {
      await box.uncheck({ force: true });
    }
  }
}

export async function expectModulesState(page: any, moduleIds: string[], enabled: boolean) {
  for (const id of moduleIds) {
    const box = page.locator(`#${id}`);
    if (enabled) {
      await expect(box).toBeChecked();
    } else {
      await expect(box).not.toBeChecked();
    }
  }
}

export async function saveAndExpectSaved(page: any) {
  await page.getByRole('button', { name: /Save Changes/i }).click();
  await expect(page.locator('.notice-success, .notice.updated, #setting-error-mlp-setting'))
    .toContainText(/Settings saved/i);
}

/**
 * Backwards-compatible helper: toggle modules and save.
 * Prefer using toggleModuleCheckboxes + saveAndExpectSaved for finer control.
 */
export async function setModules(page: any, moduleIds: string[], enabled: boolean) {
  await toggleModuleCheckboxes(page, moduleIds, enabled);
  await saveAndExpectSaved(page);
}

/**
 * Ensure the Automatic Translation module is enabled; saves only if a change is needed.
 */
export async function ensureAutomaticTranslationEnabled(page: any) {
  const autoBox = page.locator('#multilingualpress-module-automatic-translation');
  if (!(await autoBox.isChecked().catch(() => false))) {
    await autoBox.check({ force: true });
    await saveAndExpectSaved(page);
  }
}
