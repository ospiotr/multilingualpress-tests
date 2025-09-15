import { test, expect } from '@wordpress/e2e-test-utils-playwright';

const PLUGIN_SLUG = 'multilingualpress/multilingualpress.php';

async function goToNetworkPlugins(admin: any) {
  await admin.visitAdminPage('network/plugins.php');
}

async function getPluginRow(page: any) {
  const row = page.locator(`tr[data-plugin="${PLUGIN_SLUG}"]`);
  if (await row.count() === 0) return null;
  return row;
}

test.describe('Activate / Deactivate MultilingualPress plugin', () => {
  test('network-activate MultilingualPress plugin', async ({ admin, page }) => {
    await goToNetworkPlugins(admin);

    const row = await getPluginRow(page);
    test.skip(!row, `Plugin row for ${PLUGIN_SLUG} not found; ensure the plugin is installed.`);

    // If already active, ensure we see the deactivate action and exit.
    const deactivateLink = row!.getByRole('link', { name: /Network Deactivate/i });
    if (await deactivateLink.isVisible().catch(() => false)) {
      await expect(deactivateLink).toBeVisible();
      return;
    }

    const activateLink = row!.getByRole('link', { name: /Network Activate/i });
    await expect(activateLink).toBeVisible();
    await activateLink.click();

    // Expect success notice
    await expect(page.locator('.notice-success, .notice.updated, #message'))
      .toContainText(/Plugin activated|activated/i);

    // Back on the plugins list, the row should now offer "Network Deactivate"
    await goToNetworkPlugins(admin);
    const newRow = await getPluginRow(page);
    await expect(newRow!.getByRole('link', { name: /Network Deactivate/i })).toBeVisible();
  });

  test('network-deactivate MultilingualPress plugin', async ({ admin, page }) => {
    await goToNetworkPlugins(admin);

    const row = await getPluginRow(page);
    test.skip(!row, `Plugin row for ${PLUGIN_SLUG} not found; ensure the plugin is installed.`);

    const deactivateLink = row!.getByRole('link', { name: /Network Deactivate/i });
    if (await deactivateLink.isVisible().catch(() => false)) {
      await deactivateLink.click();

      // Expect success notice (text varies based on WP version and action)
      await expect(page.locator('.notice-success, .notice.updated, #message'))
        .toContainText(/deactivated|Plugin deactivated|deactivation/i);

      // Row should now offer "Network Activate"
      await goToNetworkPlugins(admin);
      const newRow = await getPluginRow(page);
      await expect(newRow!.getByRole('link', { name: /Network Activate/i })).toBeVisible();
    } else {
      // Already inactive → ensure activate link is present as assertion
      await expect(row!.getByRole('link', { name: /Network Activate/i })).toBeVisible();
    }
  });
});

