# MultilingualPress E2E Automation with Playwright

## 📌 Overview
This project automates key MultilingualPress scenarios using the **WordPress E2E Test Utils Playwright package**. The tests cover **License Activation, Module Management, Automatic Translation (OpenAI), and more** in a WordPress Multisite environment.

## 🛠️ Setup Instructions

### 1️⃣ Prerequisites
- Node.js (v16 or later)
- Playwright installed globally
- A local or remote WordPress Multisite with the MultilingualPress plugin activated
- Admin credentials for WordPress

### 2️⃣ Install Dependencies
Run the following commands to set up the project:
```
npm init -y
npm install --save-dev @playwright/test
npm install --save-dev @wordpress/e2e-test-utils-playwright
npm install dotenv
```

### 3️⃣ WordPress Setup
- Ensure your WordPress is a Multisite, then install MultilingualPress.

#### A) Make WordPress a Multisite (required)
- Dashboard: Add `define('WP_ALLOW_MULTISITE', true);` to `wp-config.php`, then go to `Tools > Network Setup`, choose Subdomains or Subdirectories, follow WordPress’s instructions to add the provided constants to `wp-config.php` and rewrite rules to `.htaccess`. Log in again and confirm `My Sites > Network Admin` exists.
- WP‑CLI (convert an existing single site):
  - `wp core multisite-convert --title="Your Network" --subdomains` (omit `--subdomains` for subdirectory mode)
- WP‑CLI (fresh multisite install):
  - `wp core multisite-install --url="example.test" --title="Your Network" --admin_user="admin" --admin_password="password" --admin_email="you@example.com" --subdomains`

#### B) Install MultilingualPress (network‑wide)
- Dashboard: `My Sites > Network Admin > Plugins > Add New > Upload Plugin`, select your `multilingualpress.zip`
- WP‑CLI (with a ZIP on disk): `wp plugin install /absolute/path/to/multilingualpress.zip --activate-network`

Note: MultilingualPress v4+ is a premium plugin. If you use Composer or a private repository, install per vendor instructions, then network‑activate in the Network Admin.

### 4️⃣ Configure Environment Variables
Create a `.env` file in the root directory and add the following:
```sh
# WordPress Admin Credentials
WP_USERNAME=
WP_PASSWORD=
WP_BASE_URL=

# HTTP Basic Auth (if needed)
AUTH_USER=
AUTH_PWD=

# MultilingualPress License
MLP_MASTER_API_KEY=
MLP_PRODUCT_ID=

# OpenAI Integration
MLP_OPENAI_KEY=

# Database reset (optional, for per-test reset)
DB_HOST=
DB_PORT=
DB_USER=
DB_PASSWORD=
DB_NAME=
```

## 🚀 Running Tests
To execute the tests, run:
```sh
npx playwright test
```
For headed mode (visible browser):
```sh
npx playwright test --headed
```

## 📝 Test Scenarios

### ✅ MultilingualPress License
- Activate license using API key and product ID
- Deactivate and reactivate license

### ✅ Module Management
- Enable/disable specific MultilingualPress modules
- Verify module state persistence

### ✅ Automatic Translation (OpenAI)
- Enable Automatic Translation module
- Configure OpenAI API key, model, and formality
- Verify settings persistence


## 🔧 Utility Helpers
Custom helpers under `tests/helpers/`:
- `admin.ts`: Navigation to MultilingualPress tabs.
- `modules.ts`: `ACTIVE_MODULE_IDS`, `setModules()`, `toggleModuleCheckboxes()`, `saveAndExpectSaved()`, `ensureAutomaticTranslationEnabled()`.
- `license.ts`: `activateLicense()` and lower-level license helpers.
- `translation.ts`: `ensureAutomaticTranslationModuleEnabled()`, `configureOpenAI()`, `expectOpenAISettings()`.
- `env.ts`: `getFirstEnv()` utility for environment variables.

## 📌 Folder Structure
```
├── tests/
│   ├── ActivateLicense.spec.ts
│   ├── DeactivateLicense.spec.ts
│   ├── Modules.spec.ts
│   ├── OpenAI.spec.ts
│   ├── helpers/
│   │   ├── admin.ts
│   │   ├── env.ts
│   │   ├── license.ts
│   │   ├── modules.ts
│   │   └── translation.ts
│   └── fixtures/
│       └── sql/
│           └── local.sql
├── .env
├── package.json
├── playwright.config.js
├── README.md
```

## 🔁 Automatic DB Reset Per Test (optional)
If you set `DB_RESET_SQL` in `.env`, the test runner imports that SQL file after each test to ensure a clean baseline. If `DB_RESET_SQL` is not set or the file is missing, the reset is skipped.

- Set `DB_RESET_SQL` to an absolute path or a path relative to the repo root (e.g., `tests/fixtures/sql/local.sql`).
- Provide DB credentials (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) or set `WP_PATH` to use WP‑CLI.
- Requires `mysql` CLI in your PATH (unless using WP‑CLI via `WP_PATH`).
- Configured via `config/db-reset-reporter.js`.
- Test execution runs with a single worker and `fullyParallel: false` to avoid race conditions during reset.

## 📖 Additional Resources
- [Playwright Documentation](https://playwright.dev/)
- [MultilingualPress](https://multilingualpress.org/)
- [WordPress E2E Test Utils](https://github.com/WordPress/gutenberg/tree/trunk/packages/e2e-test-utils-playwright)

## 🎯 Future Enhancements
- Extend tests for site relationships and language switching
- Automate license renewal and error scenarios
- Improve test coverage for all MultilingualPress modules

---
📌 **Happy Testing! 🚀**
