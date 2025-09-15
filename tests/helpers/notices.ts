import { expect } from '@playwright/test';

export async function dismissWelcomeIfPresent(page: any) {
  const dismiss = page.locator('.notice-multilingualpress .notice-dismiss');
  if (await dismiss.isVisible().catch(() => false)) {
    await dismiss.click();
  }
}

export async function expectSavedNotice(page: any, pattern: RegExp = /Settings saved/i) {
  await expect(page.locator('.notice-success, .notice.updated, #setting-error-mlp-setting'))
    .toContainText(pattern);
}

