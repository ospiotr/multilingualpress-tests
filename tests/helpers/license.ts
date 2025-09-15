import { expect } from '@playwright/test';
import { goToLicense } from './admin';

export async function deactivateLicenseIfActive(page: any) {
  const deactivateBtn = page.getByRole('button', { name: /Deactivate License/i });
  if (await deactivateBtn.isVisible().catch(() => false)) {
    await deactivateBtn.click();
    await expect(page.locator('.notice-success, .notice.updated, #setting-error-mlp-setting'))
      .toContainText(/Settings saved|License deactivated|success/i);
  }
}

export async function fillLicenseForm(page: any, masterKey: string, productId: string) {
  const keyInput = page.getByLabel(/Master API Key/i).or(
    page.locator('input[name="multilingualpress_license[master_api_key]"]')
  );
  const productInput = page.getByLabel(/Product ID/i).or(
    page.locator('input[name="multilingualpress_license[product_id]"]')
  );
  await keyInput.fill(String(masterKey));
  await productInput.fill(String(productId));
}

export async function activateLicense(admin: any, page: any, masterKey: string, productId: string) {
  await goToLicense(admin);
  await deactivateLicenseIfActive(page);
  await fillLicenseForm(page, masterKey, productId);

  const activateBtn = page.getByRole('button', { name: /Activate License|Save Changes|Activate/i });
  await activateBtn.click();

  await expect(page.locator('.notice-success, .notice.updated, #setting-error-mlp-setting'))
    .toContainText(/Settings saved|License (.*) active|activated/i);

  // Optional status text
  await expect(page.locator('.mlp-license-settings .table-body-block td'))
    .toContainText(/License .* is active\./i);
}

