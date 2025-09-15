import { expect } from '@playwright/test';
import { goToAutomaticTranslation, goToModules } from './admin';
import { ensureAutomaticTranslationEnabled, saveAndExpectSaved } from './modules';

export type OpenAISettings = {
  key: string;
  model: string;
  formality: string;
};

export async function ensureAutomaticTranslationModuleEnabled(admin: any, page: any) {
  await goToModules(admin);
  await ensureAutomaticTranslationEnabled(page);
}

export async function configureOpenAI(page: any, settings: OpenAISettings) {
  const { key, model, formality } = settings;

  const openaiToggle = page.locator('#openai_enabled');
  await openaiToggle.check();

  const keySelector = '#openai_key';
  await page.evaluate(({ sel, val }) => {
    const el = document.querySelector(sel) as HTMLInputElement | null;
    if (el) {
      el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }, { sel: keySelector, val: String(key) });

  await page.locator('#openai_model').selectOption(model);
  await page.locator('#default_translation_formality').selectOption(formality);

  await saveAndExpectSaved(page);
}

export async function expectOpenAISettings(admin: any, page: any, expected: { model: string; formality: string }) {
  await goToAutomaticTranslation(admin);
  await expect(page.locator('#openai_enabled')).toBeChecked();
  await expect(page.locator('#openai_model')).toHaveValue(expected.model);
  await expect(page.locator('#default_translation_formality')).toHaveValue(expected.formality);
}

