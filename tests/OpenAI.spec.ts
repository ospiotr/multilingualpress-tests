import { test } from '@wordpress/e2e-test-utils-playwright';
import { getFirstEnv } from './helpers/env';
import { goToAutomaticTranslation } from './helpers/admin';
import { ensureAutomaticTranslationModuleEnabled, configureOpenAI, expectOpenAISettings } from './helpers/translation';

const OPENAI_KEY = getFirstEnv('MLP_OPENAI_KEY', 'OPENAI_API_KEY');
const LOW_COST_MODEL = 'gpt-4o-mini';
const FORMALITY = 'formal';

test.describe('Automatic Translation → OpenAI', () => {
  test('activate OpenAI, set key, model and formality; save & persist', async ({ admin, page }) => {
    test.skip(!OPENAI_KEY, 'Missing env: set MLP_OPENAI_KEY or OPENAI_API_KEY');

    await ensureAutomaticTranslationModuleEnabled(admin, page);

    await goToAutomaticTranslation(admin);
    await configureOpenAI(page, { key: String(OPENAI_KEY), model: LOW_COST_MODEL, formality: FORMALITY });

    // Reload & verify persistence (key is not echoed back for security)
    await expectOpenAISettings(admin, page, { model: LOW_COST_MODEL, formality: FORMALITY });
  });
});
