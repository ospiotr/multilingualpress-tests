import { test, expect } from '@wordpress/e2e-test-utils-playwright';

// Reads credentials from environment. Prefer MLP_*; fall back to generic names if provided.
const MASTER_API_KEY = process.env.MLP_MASTER_API_KEY || process.env.MASTER_API_KEY;
const PRODUCT_ID = process.env.MLP_PRODUCT_ID || process.env.PRODUCT_ID;

  test('deactivate then reactivate (end active)', async ({ admin, page }) => {
    test.skip(!MASTER_API_KEY || !PRODUCT_ID, 'Missing env: set MLP_MASTER_API_KEY and MLP_PRODUCT_ID (or MASTER_API_KEY / PRODUCT_ID).');

    // Go to License tab (Network Admin)
    await admin.visitAdminPage('network/admin.php?page=multilingualpress&tab=license');

    const deactivateBtn = page.getByRole('button', { name: /Deactivate License/i });

    // Ensure license is active before attempting deactivation
    if (!(await deactivateBtn.isVisible().catch(() => false))) {
      const keyInput = page.getByLabel(/Master API Key/i).or(
        page.locator('input[name="multilingualpress_license[master_api_key]"]')
      );
      const productInput = page.getByLabel(/Product ID/i).or(
        page.locator('input[name="multilingualpress_license[product_id]"]')
      );
      await keyInput.fill(String(MASTER_API_KEY));
      await productInput.fill(String(PRODUCT_ID));
      const activateBtnPrep = page.getByRole('button', { name: /Activate License|Save Changes|Activate/i });
      await activateBtnPrep.click();
      await expect(page.locator('.notice-success, .notice.updated, #setting-error-mlp-setting'))
        .toContainText(/Settings saved|License (.*) active|activated/i);
      // Refresh handles UIs that only update text after reload
      await admin.visitAdminPage('network/admin.php?page=multilingualpress&tab=license');
    }

    // Now perform deactivation
    await page.getByRole('button', { name: /Deactivate License/i }).click();
    await expect(page.locator('.notice-success, .notice.updated, #setting-error-mlp-setting'))
      .toContainText(/Settings saved|License deactivated|success/i);

    // Re-activate to leave environment in ACTIVE state
    const keyInput2 = page.getByLabel(/Master API Key/i).or(
      page.locator('input[name="multilingualpress_license[master_api_key]"]')
    );
    const productInput2 = page.getByLabel(/Product ID/i).or(
      page.locator('input[name="multilingualpress_license[product_id]"]')
    );
    await keyInput2.fill(String(MASTER_API_KEY));
    await productInput2.fill(String(PRODUCT_ID));
    const activateBtn = page.getByRole('button', { name: /Activate License|Save Changes|Activate/i });
    await activateBtn.click();

    await expect(page.locator('.notice-success, .notice.updated, #setting-error-mlp-setting'))
      .toContainText(/Settings saved|License (.*) active|activated/i);
    await expect(page.locator('.mlp-license-settings .table-body-block td'))
      .toContainText(/License .* is active\./i);
  });