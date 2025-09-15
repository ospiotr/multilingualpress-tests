import { test } from '@wordpress/e2e-test-utils-playwright';
import { getFirstEnv } from './helpers/env';
import { activateLicense } from './helpers/license';

const MASTER_API_KEY = getFirstEnv('MLP_MASTER_API_KEY', 'MASTER_API_KEY');
const PRODUCT_ID = getFirstEnv('MLP_PRODUCT_ID', 'PRODUCT_ID');

test('activate MultilingualPress License using values from ENV and verify', async ({ admin, page }) => {
  test.skip(!MASTER_API_KEY || !PRODUCT_ID, 'Missing env: set MLP_MASTER_API_KEY and MLP_PRODUCT_ID (or MASTER_API_KEY / PRODUCT_ID).');
  await activateLicense(admin, page, String(MASTER_API_KEY), String(PRODUCT_ID));
});
