import { test } from '@wordpress/e2e-test-utils-playwright';
import { goToModules } from './helpers/admin';
import { dismissWelcomeIfPresent } from './helpers/notices';
import { ACTIVE_MODULE_IDS, toggleModuleCheckboxes, expectModulesState, saveAndExpectSaved } from './helpers/modules';

test.describe('MultilingualPress Modules', () => {
  test('enable each module by ID, save, verify persisted', async ({ admin, page }) => {
    await goToModules(admin);
    await dismissWelcomeIfPresent(page);

    await toggleModuleCheckboxes(page, ACTIVE_MODULE_IDS, true);
    await saveAndExpectSaved(page);

    // Reload & verify persistence
    await goToModules(admin);
    await expectModulesState(page, ACTIVE_MODULE_IDS, true);
  });

  test('deactivate each module by ID, save, verify persisted', async ({ admin, page }) => {
    await goToModules(admin);

    await toggleModuleCheckboxes(page, ACTIVE_MODULE_IDS, false);
    await saveAndExpectSaved(page);

    // Reload & verify persistence
    await goToModules(admin);
    await expectModulesState(page, ACTIVE_MODULE_IDS, false);
  });
});
