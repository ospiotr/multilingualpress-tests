import { test, expect } from '@wordpress/e2e-test-utils-playwright';
import { dismissWelcomeIfPresent } from './helpers/notices';

test.describe('Network Admin → Add New Site', () => {
  test('adds a new multisite via network/site-new.php', async ({ admin, page }) => {
    const slug = `e2e-site-${Date.now()}`;
    const title = `E2E ${slug}`;
    const email = `admin+${slug}@example.com`;

    // Go to Network Admin → Add Site
    await admin.visitAdminPage('network/site-new.php');

    // Dismiss MultilingualPress welcome notice if present
    await dismissWelcomeIfPresent(page);

    // Fill required fields
    await page.locator('#site-address').fill(slug);
    await page.locator('#site-title').fill(title);
    await page.locator('#admin-email').fill(email);

    // MultilingualPress → Relationships: click "Select All"
    const relationshipsSection = page.locator('.mlp-relationships-bulk-selection');
    if (await relationshipsSection.isVisible().catch(() => false)) {
      await relationshipsSection.getByRole('link', { name: /Select All/i }).click();
      // Sanity check: at least one relation checkbox should be checked
      const firstRelation = page.locator('.mlp-relationships-languages input[type="checkbox"]').first();
      if (await firstRelation.isVisible().catch(() => false)) {
        await expect(firstRelation).toBeChecked();
      }
    }

    // Submit
    await page.getByRole('button', { name: /Add Site/i }).click();

    // Expect success notice or site info page
    const successNotice = page.locator('.notice-success, .notice.updated');
    await expect(successNotice).toContainText(/Site added|New site created|has been added/i);

    // Optional: verify we can reach the new site's dashboard link if present
    // Do not fail the test if the link is absent (theme/plugins may affect UI)
    const dashboardLink = page.getByRole('link', { name: /dashboard/i }).first();
    if (await dashboardLink.isVisible().catch(() => false)) {
      await expect(dashboardLink).toBeVisible();
    }
  });
});
